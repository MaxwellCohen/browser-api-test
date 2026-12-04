import assert from 'node:assert/strict';
import test from 'node:test';
import {
  analyzeFailureProbe,
  analyzeSsrHtml,
} from '../shared/ssr-html.mjs';
import {
  APP_SERVERS,
  assertBuilt,
  getFreePort,
  withServer,
} from './helpers.mjs';

/**
 * End-to-end coverage for the Interactive SSR Proof Lab: fetch home + failure
 * routes the same way the client UI does, then classify with shared helpers.
 */
for (const [appName, app] of Object.entries(APP_SERVERS)) {
  test(`SSR Proof Lab analysis for ${appName}`, async () => {
    assertBuilt(app.buildMarker, appName);
    const port = await getFreePort();
    const baseUrl = `http://127.0.0.1:${port}`;
    const config = app.create(port);

    await withServer({ ...config, url: `${baseUrl}/` }, async ({ getLogs }) => {
      const homeRes = await fetch(`${baseUrl}/`, {
        cache: 'no-store',
        headers: { Accept: 'text/html' },
      });
      assert.equal(homeRes.status, 200);
      const homeHtml = await homeRes.text();
      const home = analyzeSsrHtml(homeHtml, {
        expectFallbackCount: app.expectFallbackCount,
      });
      assert.equal(
        home.passed,
        true,
        `${appName} home SSR proof should pass:\n${home.checks
          .map((c) => `- ${c.ok ? 'ok' : 'FAIL'} ${c.detail}`)
          .join('\n')}`,
      );
      assert.ok(
        home.checks.some((c) => c.id === 'suspense-fallback-count'),
        'home analysis should include fallback count check',
      );

      for (const route of app.failureRoutes ?? []) {
        const res = await fetch(`${baseUrl}${route.path}`, {
          cache: 'no-store',
          headers: { Accept: 'text/html' },
        });
        const html = await res.text();
        const probe = analyzeFailureProbe(
          { status: res.status, html, logs: getLogs() },
          route.kind,
        );
        assert.equal(
          probe.ok,
          true,
          `${appName} ${route.path} (${route.kind}) should be detected as expected failure: ${probe.detail}`,
        );
        assert.equal(
          probe.hasClientContent,
          false,
          `${appName} ${route.path} must not render client-only browser content`,
        );
      }
    });
  });
}
