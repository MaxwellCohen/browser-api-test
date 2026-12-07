export const FALLBACK_TEXT = 'from server... (waiting for browser)';
export const CLIENT_ONLY_TEXT = 'Browser APIs active (rendered on client only)';
export const FLIGHT_ERROR_CHUNK_RE = /\d+:E\{\\"digest\\":/;

/**
 * @param {string} html
 */
export function stripScripts(html) {
  return String(html).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
}

/**
 * @param {string} haystack
 * @param {string} needle
 */
export function countOccurrences(haystack, needle) {
  return String(haystack).split(needle).length - 1;
}

/**
 * Analyze an SSR HTML response for use(browser()) demo signals.
 * @param {string} html
 * @param {{ expectFallbackCount?: number }} [options]
 */
export function analyzeSsrHtml(html, options = {}) {
  const source = String(html ?? '');
  const dom = stripScripts(source);
  const fallbackCount = countOccurrences(dom, FALLBACK_TEXT);
  const hasClientContent = dom.includes(CLIENT_ONLY_TEXT);
  const hasFlightError = FLIGHT_ERROR_CHUNK_RE.test(source);
  const hasNextErrorShell = source.includes('__next_error__');
  const hasInternalServerError = /500:\s*Internal Server Error/i.test(dom);
  const expectFallbackCount = options.expectFallbackCount;

  /** @type {Array<{ id: string, ok: boolean, detail: string }>} */
  const checks = [
    {
      id: 'no-client-content-in-ssr',
      ok: !hasClientContent,
      detail: hasClientContent
        ? 'SSR HTML already contains client-only browser panel text'
        : 'SSR HTML correctly omits client-only browser panel text',
    },
    {
      id: 'no-flight-error-on-home',
      ok: !hasFlightError,
      detail: hasFlightError
        ? 'SSR HTML contains an RSC Flight error chunk'
        : 'SSR HTML has no RSC Flight error chunk',
    },
  ];

  if (typeof expectFallbackCount === 'number') {
    checks.unshift({
      id: 'suspense-fallback-count',
      ok: fallbackCount === expectFallbackCount,
      detail: `Found ${fallbackCount} Suspense fallback(s); expected ${expectFallbackCount}`,
    });
  } else {
    checks.unshift({
      id: 'has-suspense-fallback',
      ok: fallbackCount > 0,
      detail:
        fallbackCount > 0
          ? `Found ${fallbackCount} Suspense fallback(s)`
          : 'No Suspense fallback text in SSR HTML',
    });
  }

  return {
    fallbackCount,
    hasClientContent,
    hasFlightError,
    hasNextErrorShell,
    hasInternalServerError,
    checks,
    passed: checks.every((check) => check.ok),
  };
}

/**
 * Classify a probe response for intentional failure routes.
 * @param {{ status: number, html: string, logs?: string }} input
 * @param {'without-use-client' | 'without-suspense'} kind
 */
export function analyzeFailureProbe({ status, html, logs = '' }, kind) {
  const source = String(html ?? '');
  const combinedLogs = String(logs ?? '');
  const hasClientContent = stripScripts(source).includes(CLIENT_ONLY_TEXT);
  const hasFlightError = FLIGHT_ERROR_CHUNK_RE.test(source);
  const hasNextErrorShell = source.includes('__next_error__');
  const hasInternalServerError = /500:\s*Internal Server Error/i.test(source);
  const hasEmptyRecoverableHole = /data-dgst=/.test(source);
  const mentionsSuspense =
    /outside a Suspense boundary|Recoverable Exception|Suspense boundary/i.test(
      `${source}\n${combinedLogs}`,
    );
  const mentionsMissingBrowser =
    /browser\) is not a function|browser is not a function/i.test(
      `${source}\n${combinedLogs}`,
    );

  let ok = false;
  let detail = '';

  if (hasClientContent) {
    ok = false;
    detail = 'Failure route unexpectedly rendered client-only browser content';
  } else if (kind === 'without-use-client') {
    ok =
      status >= 500 ||
      hasFlightError ||
      hasNextErrorShell ||
      mentionsMissingBrowser;
    detail = ok
      ? `Detected RSC/browser-export failure (HTTP ${status})`
      : `Did not detect RSC/browser-export failure (HTTP ${status})`;
  } else {
    ok =
      status >= 500 ||
      hasNextErrorShell ||
      hasInternalServerError ||
      hasEmptyRecoverableHole ||
      mentionsSuspense;
    detail = ok
      ? `Detected missing-Suspense failure (HTTP ${status})`
      : `Did not detect missing-Suspense failure (HTTP ${status})`;
  }

  return {
    ok,
    detail,
    status,
    hasClientContent,
    hasFlightError,
    hasNextErrorShell,
    hasInternalServerError,
    hasEmptyRecoverableHole,
    mentionsSuspense,
    mentionsMissingBrowser,
  };
}

/**
 * Prefer a readable DOM excerpt around the Suspense fallback marker.
 * @param {string} html
 * @param {number} [maxLen]
 */
export function excerptSsrHtml(html, maxLen = 900) {
  const dom = stripScripts(html);
  const idx = dom.indexOf(FALLBACK_TEXT);
  // Start at the tag that wraps the fallback so the excerpt never opens mid-attribute.
  const tagStart = idx === -1 ? -1 : dom.lastIndexOf('<', idx);
  const start = idx === -1 ? 0 : tagStart === -1 ? Math.max(0, idx - 120) : tagStart;
  const slice = dom.slice(start, start + maxLen).trim();
  return slice.length < dom.length ? `${slice}\n…` : slice;
}

/**
 * @param {{
 *   frameworkName: string,
 *   fetchedAt: string,
 *   home: ReturnType<typeof analyzeSsrHtml>,
 *   failures: Array<ReturnType<typeof analyzeFailureProbe> & { path: string, label: string }>,
 * }} input
 */
export function formatProofReportMarkdown({
  frameworkName,
  fetchedAt,
  home,
  failures,
}) {
  const lines = [
    `# SSR Proof — ${frameworkName}`,
    '',
    `Fetched: ${fetchedAt}`,
    '',
    `Home proof: ${home.passed ? 'PASS' : 'FAIL'} (${home.fallbackCount} fallback(s))`,
    '',
  ];
  for (const check of home.checks) {
    lines.push(`- ${check.ok ? 'PASS' : 'FAIL'}: ${check.detail}`);
  }
  if (failures.length > 0) {
    lines.push('', '## Failure routes', '');
    for (const failure of failures) {
      lines.push(
        `- \`${failure.path}\` (${failure.label}): ${
          failure.ok ? 'expected failure' : 'unexpected'
        } — HTTP ${failure.status} — ${failure.detail}`,
      );
    }
  }
  lines.push('');
  return lines.join('\n');
}
