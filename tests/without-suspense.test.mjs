import assert from 'node:assert/strict';
import test from 'node:test';
import {
  APP_SERVERS,
  CLIENT_ONLY_TEXT,
  FALLBACK_TEXT,
  assertBuilt,
  getFreePort,
  withServer,
} from './helpers.mjs';

async function assertWithoutSuspenseFails({ appName, res, html, getLogs }) {
  assert.ok(
    !html.includes(CLIENT_ONLY_TEXT),
    `${appName} /without-suspense must not render browser-only content during SSR`,
  );
  assert.ok(
    !html.includes(FALLBACK_TEXT),
    `${appName} /without-suspense must not emit a Suspense fallback (there is no boundary)`,
  );

  const logs = getLogs();
  const looksLikeFailure =
    res.status >= 500 ||
    html.includes('__next_error__') ||
    html.includes('Internal Server Error') ||
    html.includes('Expected Error') ||
    /outside a Suspense boundary|Recoverable Exception|Suspense boundary/i.test(
      logs,
    ) ||
    // TanStack Start streams an empty recoverable hole instead of a 500.
    /data-dgst=/.test(html);

  assert.ok(
    looksLikeFailure,
    `${appName} /without-suspense should fail SSR without a Suspense boundary (status ${res.status}).\nLogs:\n${logs}\nHTML tail:\n${html.slice(-500)}`,
  );
}

test('App Router /without-suspense fails when use(browser()) lacks a Suspense boundary', async () => {
  assertBuilt(APP_SERVERS['app-router'].buildMarker, 'app-router');
  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const config = APP_SERVERS['app-router'].create(port);

  await withServer({ ...config, url: `${baseUrl}/` }, async ({ getLogs }) => {
    const res = await fetch(`${baseUrl}/without-suspense`);
    const html = await res.text();
    await assertWithoutSuspenseFails({
      appName: 'app-router',
      res,
      html,
      getLogs,
    });
  });
});

test('Pages Router /without-suspense fails when use(browser()) lacks a Suspense boundary', async () => {
  assertBuilt(APP_SERVERS['pages-router'].buildMarker, 'pages-router');
  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const config = APP_SERVERS['pages-router'].create(port);

  await withServer({ ...config, url: `${baseUrl}/` }, async ({ getLogs }) => {
    const res = await fetch(`${baseUrl}/without-suspense`);
    const html = await res.text();
    await assertWithoutSuspenseFails({
      appName: 'pages-router',
      res,
      html,
      getLogs,
    });
  });
});

test('TanStack Start /without-suspense fails when use(browser()) lacks a Suspense boundary', async () => {
  assertBuilt(APP_SERVERS['tanstack-start'].buildMarker, 'tanstack-start');
  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const config = APP_SERVERS['tanstack-start'].create(port);

  await withServer({ ...config, url: `${baseUrl}/` }, async ({ getLogs }) => {
    const res = await fetch(`${baseUrl}/without-suspense`);
    const html = await res.text();
    await assertWithoutSuspenseFails({
      appName: 'tanstack-start',
      res,
      html,
      getLogs,
    });
  });
});

test('Waku /without-suspense fails when use(browser()) lacks a Suspense boundary', async () => {
  assertBuilt(APP_SERVERS.waku.buildMarker, 'waku');
  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const config = APP_SERVERS.waku.create(port);

  await withServer({ ...config, url: `${baseUrl}/` }, async ({ getLogs }) => {
    const home = await fetch(`${baseUrl}/`);
    const homeHtml = await home.text();
    assert.ok(
      homeHtml.includes(FALLBACK_TEXT),
      'Waku / should still suspend correctly with a Suspense boundary',
    );

    const res = await fetch(`${baseUrl}/without-suspense`);
    const html = await res.text();
    await assertWithoutSuspenseFails({
      appName: 'waku',
      res,
      html,
      getLogs,
    });
  });
});
