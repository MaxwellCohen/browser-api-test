#!/usr/bin/env node
/**
 * Probe each framework's home SSR HTML and print a markdown comparison table.
 *
 * Modes:
 * - Default: start production builds via APP_SERVERS (same as wire tests).
 * - COMPARE_MODE=live: hit already-running dev:all ports (3001–3004).
 */
import {
  FRAMEWORKS,
  formatComparisonMarkdown,
  frameworkDevUrl,
} from '../shared/frameworks.mjs';
import { analyzeSsrHtml } from '../shared/ssr-html.mjs';
import {
  APP_SERVERS,
  assertBuilt,
  getFreePort,
  withServer,
} from '../tests/helpers.mjs';

async function probeUrl(url, expectFallbackCount, timeoutMs = 8_000) {
  try {
    const res = await fetch(url, {
      cache: 'no-store',
      headers: { Accept: 'text/html' },
      signal: AbortSignal.timeout(timeoutMs),
    });
    const html = await res.text();
    const home = analyzeSsrHtml(html, { expectFallbackCount });
    return {
      reachable: res.ok,
      homePassed: home.passed,
      fallbackCount: home.fallbackCount,
      detail: home.passed
        ? 'home SSR proof passed'
        : home.checks
            .filter((c) => !c.ok)
            .map((c) => c.detail)
            .join('; ') || `HTTP ${res.status}`,
    };
  } catch (error) {
    return {
      reachable: false,
      detail: error instanceof Error ? error.message : 'unreachable',
    };
  }
}

async function compareLive() {
  const rows = [];
  for (const fw of FRAMEWORKS) {
    // Dev servers compile on first request, so allow a cold start.
    const result = await probeUrl(
      frameworkDevUrl(fw.port),
      fw.expectFallbackCount,
      30_000,
    );
    rows.push({
      id: fw.id,
      label: fw.label,
      ...result,
    });
  }
  return rows;
}

async function compareBuilt() {
  const rows = [];
  for (const fw of FRAMEWORKS) {
    const app = APP_SERVERS[fw.id];
    assertBuilt(app.buildMarker, fw.id);
    const port = await getFreePort();
    const baseUrl = `http://127.0.0.1:${port}`;
    const config = app.create(port);
    await withServer({ ...config, url: `${baseUrl}/` }, async () => {
      const result = await probeUrl(`${baseUrl}/`, fw.expectFallbackCount);
      rows.push({
        id: fw.id,
        label: fw.label,
        ...result,
      });
    });
  }
  return rows;
}

const mode = process.env.COMPARE_MODE === 'live' ? 'live' : 'built';
const rows = mode === 'live' ? await compareLive() : await compareBuilt();
const markdown = formatComparisonMarkdown(rows);
process.stdout.write(`# use(browser()) SSR comparison (${mode})\n\n`);
process.stdout.write(markdown);
const failed = rows.filter((row) => !row.reachable || row.homePassed === false);
process.exitCode = failed.length > 0 ? 1 : 0;
