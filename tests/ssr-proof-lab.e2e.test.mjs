import assert from 'node:assert/strict';
import test from 'node:test';
import { chromium } from 'playwright';
import {
  APP_SERVERS,
  assertBuilt,
  getFreePort,
  withServer,
} from './helpers.mjs';

test('SSR Proof Lab UI runs and reports a passing home proof (app-router)', async () => {
  assertBuilt(APP_SERVERS['app-router'].buildMarker, 'app-router');
  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const config = APP_SERVERS['app-router'].create(port);

  await withServer({ ...config, url: `${baseUrl}/` }, async () => {
    const browser = await chromium.launch({
      channel: 'chrome',
      headless: true,
    });
    try {
      const page = await browser.newPage();
      await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });
      await page.getByRole('button', { name: 'Run SSR proof' }).click();
      await page.getByRole('status').filter({ hasText: 'Home SSR proof passed.' }).waitFor({
        timeout: 15_000,
      });
      await page.getByRole('heading', { name: 'SSR HTML excerpt' }).waitFor();
      const excerpt = await page.locator('pre').first().innerText();
      assert.match(excerpt, /from server\.\.\. \(waiting for browser\)/);
      assert.ok(
        !excerpt.includes('Browser APIs active (rendered on client only)'),
        'excerpt should not include hydrated client-only panel text',
      );
    } finally {
      await browser.close();
    }
  });
});
