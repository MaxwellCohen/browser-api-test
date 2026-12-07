export const FALLBACK_TEXT: string;
export const CLIENT_ONLY_TEXT: string;
export const FLIGHT_ERROR_CHUNK_RE: RegExp;

export function stripScripts(html: string): string;
export function countOccurrences(haystack: string, needle: string): number;

export function analyzeSsrHtml(
  html: string,
  options?: { expectFallbackCount?: number },
): {
  fallbackCount: number;
  hasClientContent: boolean;
  hasFlightError: boolean;
  hasNextErrorShell: boolean;
  hasInternalServerError: boolean;
  checks: Array<{ id: string; ok: boolean; detail: string }>;
  passed: boolean;
};

export function analyzeFailureProbe(
  input: { status: number; html: string; logs?: string },
  kind: "without-use-client" | "without-suspense",
): {
  ok: boolean;
  detail: string;
  status: number;
  hasClientContent: boolean;
  hasFlightError: boolean;
  hasNextErrorShell: boolean;
  hasInternalServerError: boolean;
  hasEmptyRecoverableHole: boolean;
  mentionsSuspense: boolean;
  mentionsMissingBrowser: boolean;
};

export function excerptSsrHtml(html: string, maxLen?: number): string;

export function formatProofReportMarkdown(input: {
  frameworkName: string;
  fetchedAt: string;
  home: ReturnType<typeof analyzeSsrHtml>;
  failures: Array<
    ReturnType<typeof analyzeFailureProbe> & { path: string; label: string }
  >;
}): string;
