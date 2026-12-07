import assert from 'node:assert/strict';
import test from 'node:test';
import { chromium } from 'playwright';
import { FRAMEWORKS } from '../shared/frameworks.mjs';
import {
  APP_SERVERS,
  assertBuilt,
  getFreePort,
  withServer,
} from './helpers.mjs';

async function withPage(appName, fn) {
  const app = APP_SERVERS[appName];
  assertBuilt(app.buildMarker, appName);
  const port = await getFreePort();
  const config = app.create(port);

  await withServer({ ...config, url: `http://127.0.0.1:${port}/` }, async () => {
    const browser = await chromium.launch({
      channel: 'chrome',
      headless: true,
    });
    try {
      await fn(await browser.newPage(), port);
    } finally {
      await browser.close();
    }
  });
}

for (const fw of FRAMEWORKS) {
  test(`SSR Proof Lab UI runs and reports a passing home proof (${fw.id})`, async () => {
    await withPage(fw.id, async (page, port) => {
      await page.goto(`http://127.0.0.1:${port}/`, {
        waitUntil: 'domcontentloaded',
      });
      await page.getByRole('button', { name: 'Run SSR proof' }).click();
      await page
        .getByRole('status')
        .filter({ hasText: 'Home SSR proof passed.' })
        .waitFor({ timeout: 15_000 });
      await page.getByRole('heading', { name: 'SSR HTML excerpt' }).waitFor();
      const excerpt = await page.locator('pre').first().innerText();
      assert.match(excerpt, /^<[a-z]/);
      assert.match(excerpt, /from server\.\.\. \(waiting for browser\)/);
      assert.ok(
        !excerpt.includes('Browser APIs active (rendered on client only)'),
        'excerpt should not include hydrated client-only panel text',
      );
      assert.equal(
        await page.getByText('Expected failure detected').count(),
        fw.failureRoutes.length,
        'every failure-route probe should report the expected failure',
      );
    });
  });

  test(`Framework switcher links the three sibling dev ports (${fw.id})`, async () => {
    await withPage(fw.id, async (page, port) => {
      await page.goto(`http://127.0.0.1:${port}/`, {
        waitUntil: 'domcontentloaded',
      });
      const nav = page.getByRole('navigation', { name: 'Compare frameworks' });
      const hrefs = await nav
        .locator('a')
        .evaluateAll((links) => links.map((a) => a.getAttribute('href')));
      assert.deepEqual(
        hrefs,
        FRAMEWORKS.filter((other) => other.id !== fw.id).map(
          (other) => `http://localhost:${other.port}/`,
        ),
      );
      const current = nav.locator('[aria-current="page"]');
      assert.equal(await current.count(), 1);
      assert.match(await current.innerText(), new RegExp(fw.shortLabel));
    });
  });
}
