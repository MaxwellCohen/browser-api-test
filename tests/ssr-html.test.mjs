import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CLIENT_ONLY_TEXT,
  FALLBACK_TEXT,
  analyzeFailureProbe,
  analyzeSsrHtml,
  countOccurrences,
  excerptSsrHtml,
  formatProofReportMarkdown,
  stripScripts,
} from '../shared/ssr-html.mjs';

test('stripScripts removes script bodies before content checks', () => {
  const html = `<html><body><p>${FALLBACK_TEXT}</p><script>var x="${CLIENT_ONLY_TEXT}"</script></body></html>`;
  const stripped = stripScripts(html);
  assert.equal(stripped.includes(FALLBACK_TEXT), true);
  assert.equal(stripped.includes(CLIENT_ONLY_TEXT), false);
  assert.equal(countOccurrences(stripped, FALLBACK_TEXT), 1);
});

test('analyzeSsrHtml passes when fallback count matches and client text is absent', () => {
  const html = `<div>${FALLBACK_TEXT}</div><div>${FALLBACK_TEXT}</div>`;
  const result = analyzeSsrHtml(html, { expectFallbackCount: 2 });
  assert.equal(result.passed, true);
  assert.equal(result.fallbackCount, 2);
  assert.equal(result.hasClientContent, false);
});

test('analyzeSsrHtml fails when client-only text or flight errors appear', () => {
  const withClient = analyzeSsrHtml(`<div>${FALLBACK_TEXT}${CLIENT_ONLY_TEXT}</div>`, {
    expectFallbackCount: 1,
  });
  assert.equal(withClient.passed, false);
  assert.equal(withClient.hasClientContent, true);

  const withFlight = analyzeSsrHtml(
    `<div>${FALLBACK_TEXT}</div><script>self.__next_f.push([1,"0:E{\\"digest\\":\\"x\\"}"])</script>`,
    { expectFallbackCount: 1 },
  );
  assert.equal(withFlight.passed, false);
  assert.equal(withFlight.hasFlightError, true);
});

test('analyzeFailureProbe classifies without-use-client and without-suspense', () => {
  const rsc = analyzeFailureProbe(
    {
      status: 500,
      html: '<html><body>TypeError: browser is not a function</body></html>',
    },
    'without-use-client',
  );
  assert.equal(rsc.ok, true);
  assert.equal(rsc.mentionsMissingBrowser, true);

  const suspense = analyzeFailureProbe(
    {
      status: 200,
      html: '<div data-dgst="123"></div>',
      logs: 'outside a Suspense boundary',
    },
    'without-suspense',
  );
  assert.equal(suspense.ok, true);
  assert.equal(suspense.hasEmptyRecoverableHole, true);

  const unexpected = analyzeFailureProbe(
    {
      status: 200,
      html: `<div>${CLIENT_ONLY_TEXT}</div>`,
    },
    'without-suspense',
  );
  assert.equal(unexpected.ok, false);
});

test('excerptSsrHtml and formatProofReportMarkdown support the Proof Lab UI', () => {
  const html = `<html><body><main class="${'x'.repeat(200)}">prefix ${FALLBACK_TEXT} suffix</main><script>x</script></body></html>`;
  const excerpt = excerptSsrHtml(html, 300);
  assert.match(excerpt, /from server/);
  assert.ok(excerpt.startsWith('<main class='), 'excerpt starts at a tag boundary');
  assert.equal(excerpt.includes('<script>'), false);

  const home = analyzeSsrHtml(html, { expectFallbackCount: 1 });
  const md = formatProofReportMarkdown({
    frameworkName: 'Next.js App Router',
    fetchedAt: '12:00:00',
    home,
    failures: [
      {
        path: '/without-suspense',
        label: 'Missing Suspense',
        ok: true,
        detail: 'Detected missing-Suspense failure (HTTP 500)',
        status: 500,
        hasClientContent: false,
        hasFlightError: false,
        hasNextErrorShell: true,
        hasInternalServerError: true,
        hasEmptyRecoverableHole: false,
        mentionsSuspense: true,
        mentionsMissingBrowser: false,
      },
    ],
  });
  assert.match(md, /SSR Proof — Next\.js App Router/);
  assert.match(md, /Home proof: PASS/);
  assert.match(md, /without-suspense/);
});
