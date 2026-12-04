import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import test from 'node:test';
import {
  APP_SERVERS,
  CLIENT_ONLY_TEXT,
  FALLBACK_TEXT,
  FLIGHT_ERROR_CHUNK_RE,
  ROOT,
  assertBuilt,
  countOccurrences,
  getFreePort,
  stripScripts,
  withServer,
} from './helpers.mjs';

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
  assertBuilt(APP_SERVERS['app-router'].buildMarker, 'app-router');
  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const config = APP_SERVERS['app-router'].create(port);

  await withServer(
    { ...config, url: `${baseUrl}/` },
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
  assertBuilt(APP_SERVERS['pages-router'].buildMarker, 'pages-router');
  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const config = APP_SERVERS['pages-router'].create(port);

  await withServer(
    { ...config, url: `${baseUrl}/` },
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
  assertBuilt(APP_SERVERS['tanstack-start'].buildMarker, 'tanstack-start');
  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const config = APP_SERVERS['tanstack-start'].create(port);

  await withServer(
    { ...config, url: `${baseUrl}/` },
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
  assertBuilt(APP_SERVERS.waku.buildMarker, 'waku');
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
  const config = APP_SERVERS.waku.create(port);

  await withServer(
    { ...config, url: `${baseUrl}/` },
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
