import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(ROOT, 'scripts/dev-all.mjs');

function listenOn(port) {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => resolve(server));
  });
}

test('dev-all launcher forwards SIGTERM and exits cleanly', async () => {
  const child = spawn(process.execPath, [SCRIPT], {
    cwd: ROOT,
    env: { ...process.env, FORCE_COLOR: '0' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let output = '';
  child.stdout.on('data', (chunk) => {
    output += chunk.toString();
  });
  child.stderr.on('data', (chunk) => {
    output += chunk.toString();
  });

  await new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error(`Timed out waiting for launcher banner.\n${output}`)),
      5000,
    );
    const onData = () => {
      if (
        output.includes('Starting all frameworks') &&
        output.includes('waku') &&
        output.includes('3004')
      ) {
        clearTimeout(timer);
        child.stdout.off('data', onData);
        child.stderr.off('data', onData);
        resolve();
      }
    };
    child.stdout.on('data', onData);
    child.stderr.on('data', onData);
  });

  assert.match(output, /app-router/);
  assert.match(output, /pages-router/);
  assert.match(output, /tanstack-start/);
  assert.match(output, /waku/);
  assert.match(output, /3001/);
  assert.match(output, /3004/);

  child.kill('SIGTERM');
  const exitCode = await new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error(`Timed out waiting for launcher exit.\n${output}`)),
      8000,
    );
    child.once('exit', (code) => {
      clearTimeout(timer);
      resolve(code);
    });
  });

  assert.equal(exitCode, 0);
  assert.match(output, /Stopping/);
});

test('dev-all documents the fixed ports used by each framework', async () => {
  // Keep the ports free-check lightweight: ensure the documented ports are valid
  // TCP ports and that the launcher script still references them.
  for (const port of [3001, 3002, 3003, 3004]) {
    const server = await listenOn(port);
    await new Promise((resolve) => server.close(resolve));
  }

  const source = await import('node:fs').then((fs) =>
    fs.readFileSync(SCRIPT, 'utf8'),
  );
  assert.match(source, /port: 3001/);
  assert.match(source, /port: 3002/);
  assert.match(source, /port: 3003/);
  assert.match(source, /port: 3004/);
});
