import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import net from 'node:net';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FALLBACK_TEXT = 'from server... (waiting for browser)';
const CLIENT_ONLY_TEXT = 'Browser APIs active (rendered on client only)';
const FLIGHT_ERROR_CHUNK_RE = /\d+:E\{\\"digest\\":/;

function getFreePort() {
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

async function waitForServer(url, proc, getLogs, timeoutMs = 15_000) {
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

async function withServer({ cmd, args, cwd, env, url }, fn) {
  const proc = spawn(cmd, args, {
    cwd,
    env: { ...process.env, ...env },
    stdio: ['ignore', 'pipe', 'pipe'],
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
    await fn({ initialRes, getLogs: () => logs });
  } finally {
    if (proc.exitCode === null) {
      proc.kill('SIGTERM');
      await new Promise((resolve) => {
        const timer = setTimeout(() => {
          if (proc.exitCode === null) proc.kill('SIGKILL');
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

function countOccurrences(haystack, needle) {
  return haystack.split(needle).length - 1;
}

function stripScripts(html) {
  return html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
}

function assertBuilt(relativePath, appName) {
  const fullPath = path.join(ROOT, relativePath);
  assert.ok(
    existsSync(fullPath),
    `Expected build output at ${relativePath} for ${appName}. Run "npm run build" first.`,
  );
}

test('react-dom exports browser() in client/SSR runtimes and omits it under react-server', () => {
  const recoverableSymbol = Symbol.for('react.recoverable');

  const clientTargets = [
    {
      name: 'app-router (Next.js compiled react-dom)',
      entry: path.join(
        ROOT,
        'app-router/node_modules/next/dist/compiled/react-dom/index.js',
      ),
    },
    {
      name: 'pages-router',
      entry: path.join(ROOT, 'pages-router/node_modules/react-dom/index.js'),
    },
    {
      name: 'tanstack-start',
      entry: path.join(ROOT, 'tanstack-start/node_modules/react-dom/index.js'),
    },
    {
      name: 'waku',
      entry: path.join(ROOT, 'waku/node_modules/react-dom/index.js'),
    },
  ];

  const req = createRequire(import.meta.url);
  for (const { name, entry } of clientTargets) {
    const reactDom = req(entry);
    assert.equal(
      typeof reactDom.browser,
      'function',
      `${name} should export browser()`,
    );
    const usable = reactDom.browser();
    assert.equal(
      usable.$$typeof,
      recoverableSymbol,
      `${name} browser() should return a react.recoverable usable`,
    );
  }

  // Verify that under the react-server export condition, react-dom omits browser().
  const serverExportType = execFileSync(
    process.execPath,
    [
      '--conditions=react-server',
      '-e',
      'const rd = require("react-dom"); process.stdout.write(typeof rd.browser);',
    ],
    { cwd: path.join(ROOT, 'waku'), encoding: 'utf8' },
  );
  assert.equal(
    serverExportType,
    'undefined',
    'react-dom under react-server condition must not export browser()',
  );
});

test('Next.js App Router: / suspends with "use client" and /without-use-client reproduces RSC failure', async () => {
  assertBuilt('app-router/.next/BUILD_ID', 'app-router');
  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const nextBin = path.join(ROOT, 'app-router/node_modules/.bin/next');

  await withServer(
    {
      cmd: nextBin,
      args: ['start', '-H', '127.0.0.1', '-p', String(port)],
      cwd: path.join(ROOT, 'app-router'),
      url: `${baseUrl}/`,
    },
    async ({ initialRes, getLogs }) => {
      assert.equal(initialRes.status, 200);
      const html = await initialRes.text();
      const domHtml = stripScripts(html);
      assert.match(domHtml, /Next\.js App Router/);
      assert.match(domHtml, /RSC \+ SSR/);
      assert.equal(
        countOccurrences(domHtml, FALLBACK_TEXT),
        1,
        'App Router / should render one Suspense SSR fallback in DOM',
      );
      assert.ok(
        !domHtml.includes(CLIENT_ONLY_TEXT),
        'App Router / must not render browser-only content during SSR',
      );
      assert.ok(
        !FLIGHT_ERROR_CHUNK_RE.test(html),
        'App Router / must not emit an RSC Flight error chunk',
      );
      assert.match(
        domHtml,
        /undefined/,
        'App Router / should report typeof reactDom.browser === undefined in RSC',
      );

      const withoutRes = await fetch(`${baseUrl}/without-use-client`);
      const withoutHtml = await withoutRes.text();
      assert.ok(
        !withoutHtml.includes(CLIENT_ONLY_TEXT),
        'App Router /without-use-client must not render browser-only content',
      );
      assert.match(
        withoutHtml,
        FLIGHT_ERROR_CHUNK_RE,
        'App Router /without-use-client should emit an RSC Flight error chunk',
      );
      assert.match(
        getLogs(),
        /browser\) is not a function/,
        'App Router /without-use-client should log TypeError for missing browser()',
      );
    },
  );
});

test('Next.js Pages Router: both with and without "use client" suspend cleanly during SSR', async () => {
  assertBuilt('pages-router/.next/BUILD_ID', 'pages-router');
  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const nextBin = path.join(ROOT, 'pages-router/node_modules/.bin/next');

  await withServer(
    {
      cmd: nextBin,
      args: ['start', '-H', '127.0.0.1', '-p', String(port)],
      cwd: path.join(ROOT, 'pages-router'),
      url: `${baseUrl}/`,
    },
    async ({ initialRes }) => {
      assert.equal(initialRes.status, 200);
      const html = await initialRes.text();
      const domHtml = stripScripts(html);
      assert.match(domHtml, /Next\.js Pages Router/);
      assert.match(domHtml, /SSR \(No RSC\)/);
      assert.equal(
        countOccurrences(domHtml, FALLBACK_TEXT),
        2,
        'Pages Router / should render both Suspense SSR fallbacks in DOM',
      );
      assert.ok(
        !domHtml.includes(CLIENT_ONLY_TEXT),
        'Pages Router / must not render browser-only content during SSR',
      );
    },
  );
});

test('TanStack Start: both with and without "use client" suspend cleanly during SSR', async () => {
  assertBuilt('tanstack-start/.output/server/index.mjs', 'tanstack-start');
  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;

  await withServer(
    {
      cmd: process.execPath,
      args: ['.output/server/index.mjs'],
      cwd: path.join(ROOT, 'tanstack-start'),
      env: { HOST: '127.0.0.1', PORT: String(port) },
      url: `${baseUrl}/`,
    },
    async ({ initialRes }) => {
      assert.equal(initialRes.status, 200);
      const html = await initialRes.text();
      const domHtml = stripScripts(html);
      assert.match(domHtml, /TanStack Start/);
      assert.match(domHtml, /Isomorphic SSR \(No RSC\)/);
      assert.equal(
        countOccurrences(domHtml, FALLBACK_TEXT),
        2,
        'TanStack Start / should render both Suspense SSR fallbacks in DOM',
      );
      assert.ok(
        !domHtml.includes(CLIENT_ONLY_TEXT),
        'TanStack Start / must not render browser-only content during SSR',
      );
    },
  );
});

test('Waku: static / suspends cleanly without RSC errors and dynamic /without-use-client reproduces RSC failure', async () => {
  assertBuilt('waku/dist/public/index.html', 'waku');
  const staticHtml = readFileSync(
    path.join(ROOT, 'waku/dist/public/index.html'),
    'utf8',
  );
  assert.ok(
    !FLIGHT_ERROR_CHUNK_RE.test(staticHtml),
    'Waku static index.html must not contain an RSC Flight error chunk',
  );

  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const wakuBin = path.join(ROOT, 'waku/node_modules/.bin/waku');

  await withServer(
    {
      cmd: wakuBin,
      args: ['start', '-h', '127.0.0.1', '-p', String(port)],
      cwd: path.join(ROOT, 'waku'),
      url: `${baseUrl}/`,
    },
    async ({ initialRes, getLogs }) => {
      assert.equal(initialRes.status, 200);
      const html = await initialRes.text();
      const domHtml = stripScripts(html);
      assert.match(domHtml, /Waku/);
      assert.match(domHtml, /RSC \+ SSR/);
      assert.equal(
        countOccurrences(domHtml, FALLBACK_TEXT),
        1,
        'Waku / should render one Suspense SSR fallback in DOM',
      );
      assert.ok(
        !domHtml.includes(CLIENT_ONLY_TEXT),
        'Waku / must not render browser-only content during SSR',
      );
      assert.ok(
        !FLIGHT_ERROR_CHUNK_RE.test(html),
        'Waku / must not emit an RSC Flight error chunk',
      );
      assert.match(
        domHtml,
        /undefined/,
        'Waku / should report typeof reactDom.browser === undefined in RSC',
      );

      const withoutRes = await fetch(`${baseUrl}/without-use-client`);
      const withoutHtml = await withoutRes.text();
      assert.ok(
        !withoutHtml.includes(CLIENT_ONLY_TEXT),
        'Waku /without-use-client must not render browser-only content',
      );
      assert.match(
        withoutHtml,
        FLIGHT_ERROR_CHUNK_RE,
        'Waku /without-use-client should emit an RSC Flight error chunk',
      );
      assert.match(
        getLogs(),
        /browser\) is not a function/,
        'Waku /without-use-client should log TypeError for missing browser()',
      );
    },
  );
});
