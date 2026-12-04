#!/usr/bin/env node
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const COLORS = {
  reset: '\x1b[0m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
};

const APPS = [
  {
    name: 'app-router',
    color: COLORS.blue,
    port: 3001,
    cmd: 'npm',
    args: ['run', 'dev', '--prefix', 'app-router', '--', '-p', '3001'],
  },
  {
    name: 'pages-router',
    color: COLORS.green,
    port: 3002,
    cmd: 'pnpm',
    args: ['--dir', 'pages-router', 'run', 'dev', '--', '-p', '3002'],
  },
  {
    name: 'tanstack-start',
    color: COLORS.magenta,
    port: 3003,
    cmd: 'npm',
    args: ['run', 'dev', '--prefix', 'tanstack-start', '--', '--port', '3003'],
  },
  {
    name: 'waku',
    color: COLORS.cyan,
    port: 3004,
    cmd: 'pnpm',
    args: ['--dir', 'waku', 'run', 'dev', '--', '-p', '3004'],
  },
];

const children = new Map();
let shuttingDown = false;

function prefixLines(name, color, chunk, stream) {
  const text = chunk.toString();
  for (const line of text.split(/\r?\n/)) {
    if (!line) continue;
    stream.write(
      `${color}[${name}]${COLORS.reset} ${COLORS.dim}${line}${COLORS.reset}\n`,
    );
  }
}

function killProcessTree(child, signal) {
  if (!child.pid) return;
  if (process.platform === 'win32') {
    child.kill(signal);
    return;
  }
  try {
    // Negative PID targets the process group created with detached:true.
    process.kill(-child.pid, signal);
  } catch {
    try {
      child.kill(signal);
    } catch {
      // Already exited.
    }
  }
}

function startApp(app) {
  const child = spawn(app.cmd, app.args, {
    cwd: ROOT,
    env: { ...process.env, FORCE_COLOR: '0' },
    stdio: ['ignore', 'pipe', 'pipe'],
    detached: process.platform !== 'win32',
  });
  children.set(app.name, child);

  child.stdout.on('data', (chunk) =>
    prefixLines(app.name, app.color, chunk, process.stdout),
  );
  child.stderr.on('data', (chunk) =>
    prefixLines(app.name, app.color, chunk, process.stderr),
  );
  child.on('exit', (code, signal) => {
    children.delete(app.name);
    const reason = signal ? `signal ${signal}` : `code ${code ?? 0}`;
    process.stderr.write(
      `${app.color}[${app.name}]${COLORS.reset} exited (${reason})\n`,
    );
    if (!shuttingDown && code && code !== 0) {
      shutdown(code);
    }
  });
}

function shutdown(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  process.stderr.write(
    `${COLORS.yellow}Stopping ${children.size} dev server(s)...${COLORS.reset}\n`,
  );
  for (const child of children.values()) {
    killProcessTree(child, 'SIGTERM');
  }

  const forceTimer = setTimeout(() => {
    for (const child of children.values()) {
      killProcessTree(child, 'SIGKILL');
    }
    process.exit(exitCode);
  }, 4000);
  forceTimer.unref();

  const waitForEmpty = setInterval(() => {
    if (children.size === 0) {
      clearInterval(waitForEmpty);
      process.exit(exitCode);
    }
  }, 50);
  waitForEmpty.unref();
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

process.stdout.write(
  `${COLORS.yellow}Starting all frameworks on ports 3001–3004 (Ctrl+C to stop)${COLORS.reset}\n`,
);
for (const app of APPS) {
  process.stdout.write(
    `${app.color}→ ${app.name}${COLORS.reset} http://localhost:${app.port}\n`,
  );
  startApp(app);
}
