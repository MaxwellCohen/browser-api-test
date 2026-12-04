import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CLIENT_ONLY_TEXT,
  FALLBACK_TEXT,
  FLIGHT_ERROR_CHUNK_RE,
  countOccurrences,
  stripScripts,
} from '../shared/ssr-html.mjs';

export {
  CLIENT_ONLY_TEXT,
  FALLBACK_TEXT,
  FLIGHT_ERROR_CHUNK_RE,
  countOccurrences,
  stripScripts,
};

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function getFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      const port = typeof address === 'object' && address ? address.port : 0;
      server.close((err) => (err ? reject(err) : resolve(port)));
    });
  });
}

export async function waitForServer(url, proc, getLogs, timeoutMs = 15_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (proc.exitCode !== null) {
      throw new Error(
        `Server exited early with code ${proc.exitCode}.\nLogs:\n${getLogs()}`,
      );
    }
    try {
      const res = await fetch(url);
      return res;
    } catch {
      await new Promise((r) => setTimeout(r, 150));
    }
  }
  throw new Error(
    `Timed out waiting for ${url} after ${timeoutMs}ms.\nLogs:\n${getLogs()}`,
  );
}

function killProcessTree(proc, signal) {
  if (!proc.pid) return;
  if (process.platform === 'win32') {
    proc.kill(signal);
    return;
  }
  try {
    process.kill(-proc.pid, signal);
  } catch {
    try {
      proc.kill(signal);
    } catch {
      // Already exited.
    }
  }
}

export async function withServer({ cmd, args, cwd, env, url }, fn) {
  const proc = spawn(cmd, args, {
    cwd,
    env: { ...process.env, ...env },
    stdio: ['ignore', 'pipe', 'pipe'],
    detached: process.platform !== 'win32',
  });
  let logs = '';
  proc.stdout.on('data', (chunk) => {
    logs += chunk.toString();
  });
  proc.stderr.on('data', (chunk) => {
    logs += chunk.toString();
  });

  try {
    const initialRes = await waitForServer(url, proc, () => logs);
    return await fn({
      initialRes,
      getLogs: () => logs,
      baseUrl: url.replace(/\/$/, ''),
    });
  } finally {
    if (proc.exitCode === null) {
      killProcessTree(proc, 'SIGTERM');
      await new Promise((resolve) => {
        const timer = setTimeout(() => {
          if (proc.exitCode === null) killProcessTree(proc, 'SIGKILL');
          resolve();
        }, 3000);
        proc.once('exit', () => {
          clearTimeout(timer);
          resolve();
        });
      });
    }
  }
}

export function assertBuilt(relativePath, appName) {
  const fullPath = path.join(ROOT, relativePath);
  assert.ok(
    existsSync(fullPath),
    `Expected build output at ${relativePath} for ${appName}. Run "npm run build" first.`,
  );
}

export const APP_SERVERS = {
  'app-router': {
    buildMarker: 'app-router/.next/BUILD_ID',
    expectedPanels: 1,
    expectFallbackCount: 1,
    storageKey: 'browser-api-test:app-router:with-use-client',
    failureRoutes: [
      { path: '/without-use-client', kind: 'without-use-client' },
      { path: '/without-suspense', kind: 'without-suspense' },
    ],
    create(port) {
      return {
        cmd: path.join(ROOT, 'app-router/node_modules/.bin/next'),
        args: ['start', '-H', '127.0.0.1', '-p', String(port)],
        cwd: path.join(ROOT, 'app-router'),
      };
    },
  },
  'pages-router': {
    buildMarker: 'pages-router/.next/BUILD_ID',
    expectedPanels: 2,
    expectFallbackCount: 2,
    storageKey: 'browser-api-test:pages-router:with-use-client',
    failureRoutes: [{ path: '/without-suspense', kind: 'without-suspense' }],
    create(port) {
      return {
        cmd: path.join(ROOT, 'pages-router/node_modules/.bin/next'),
        args: ['start', '-H', '127.0.0.1', '-p', String(port)],
        cwd: path.join(ROOT, 'pages-router'),
      };
    },
  },
  'tanstack-start': {
    buildMarker: 'tanstack-start/.output/server/index.mjs',
    expectedPanels: 2,
    expectFallbackCount: 2,
    storageKey: 'browser-api-test:tanstack-start:with-use-client',
    failureRoutes: [{ path: '/without-suspense', kind: 'without-suspense' }],
    create(port) {
      return {
        cmd: process.execPath,
        args: ['.output/server/index.mjs'],
        cwd: path.join(ROOT, 'tanstack-start'),
        env: { HOST: '127.0.0.1', PORT: String(port) },
      };
    },
  },
  waku: {
    buildMarker: 'waku/dist/public/index.html',
    expectedPanels: 1,
    expectFallbackCount: 1,
    storageKey: 'browser-api-test:waku:with-use-client',
    failureRoutes: [
      { path: '/without-use-client', kind: 'without-use-client' },
      { path: '/without-suspense', kind: 'without-suspense' },
    ],
    create(port) {
      return {
        cmd: path.join(ROOT, 'waku/node_modules/.bin/waku'),
        args: ['start', '-h', '127.0.0.1', '-p', String(port)],
        cwd: path.join(ROOT, 'waku'),
      };
    },
  },
};
