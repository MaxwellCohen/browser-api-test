import assert from 'node:assert/strict';
import test from 'node:test';
import { chromium } from 'playwright';
import {
  APP_SERVERS,
  CLIENT_ONLY_TEXT,
  FALLBACK_TEXT,
  assertBuilt,
  getFreePort,
  withServer,
} from './helpers.mjs';

const HYDRATION_ERROR_RE =
  /Minified React error #(418|423|425)|Hydration failed|did not match|Text content does not match|A tree hydrated but some attributes/i;

async function assertHydrationAndPersistence({
  appName,
  expectedPanels,
  storageKey,
  page,
  baseUrl,
}) {
  const consoleMessages = [];
  const pageErrors = [];
  page.on('console', (msg) => {
    consoleMessages.push({ type: msg.type(), text: msg.text() });
  });
  page.on('pageerror', (err) => {
    pageErrors.push(err.message);
  });

  await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });

  await page.waitForFunction(
    (text) => !document.body.innerText.includes(text),
    FALLBACK_TEXT,
    { timeout: 15_000 },
  );

  await page.waitForSelector(`text=${CLIENT_ONLY_TEXT}`, { timeout: 15_000 });

  const panels = await page.locator(`text=${CLIENT_ONLY_TEXT}`).count();
  assert.equal(
    panels,
    expectedPanels,
    `${appName} should hydrate ${expectedPanels} browser-API panel(s)`,
  );

  const firstCount = page.locator('p[aria-live="polite"]').first();
  assert.match(await firstCount.innerText(), /Count: \d+/);

  const viewportText = await page
    .locator('dt:text-is("Viewport") + dd')
    .first()
    .innerText();
  assert.match(viewportText, /^\d+ × \d+$/);

  const locationText = await page
    .locator('dt:text-is("Location") + dd')
    .first()
    .innerText();
  assert.ok(
    locationText.includes(baseUrl),
    `${appName} Location should include ${baseUrl}`,
  );

  const before = Number.parseInt(
    (await firstCount.innerText()).replace('Count: ', ''),
    10,
  );
  await page.getByRole('button', { name: 'Increment count' }).first().click();
  await page.waitForFunction(
    (expected) => {
      const el = document.querySelector('p[aria-live="polite"]');
      return el && el.textContent === `Count: ${expected}`;
    },
    before + 1,
    { timeout: 5_000 },
  );

  const stored = await page.evaluate(
    (key) => window.localStorage.getItem(key),
    storageKey,
  );
  assert.equal(stored, String(before + 1));

  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector(`text=${CLIENT_ONLY_TEXT}`, { timeout: 15_000 });
  const afterReload = await page
    .locator('p[aria-live="polite"]')
    .first()
    .innerText();
  assert.equal(afterReload, `Count: ${before + 1}`);

  const hydrationErrors = [
    ...pageErrors,
    ...consoleMessages.filter((m) => m.type === 'error').map((m) => m.text),
  ].filter((text) => HYDRATION_ERROR_RE.test(text));

  assert.deepEqual(
    hydrationErrors,
    [],
    `${appName} must not emit hydration mismatches.\n${hydrationErrors.join('\n')}`,
  );
}

for (const [appName, app] of Object.entries(APP_SERVERS)) {
  test(`Playwright hydration: ${appName} recovers from SSR fallback, reads browser APIs, and persists localStorage`, async () => {
    assertBuilt(app.buildMarker, appName);

    const port = await getFreePort();
    const baseUrl = `http://127.0.0.1:${port}`;
    const serverConfig = app.create(port);

    await withServer(
      {
        cmd: serverConfig.cmd,
        args: serverConfig.args,
        cwd: serverConfig.cwd,
        env: serverConfig.env,
        url: `${baseUrl}/`,
      },
      async () => {
        // Prefer the system Chrome channel to avoid shipping a Playwright
        // Chromium download in this environment.
        const browser = await chromium.launch({
          channel: 'chrome',
          headless: true,
        });
        try {
          const context = await browser.newContext();
          const page = await context.newPage();
          await assertHydrationAndPersistence({
            appName,
            expectedPanels: app.expectedPanels,
            storageKey: app.storageKey,
            page,
            baseUrl,
          });
          await context.close();
        } finally {
          await browser.close();
        }
      },
    );
  });
}
