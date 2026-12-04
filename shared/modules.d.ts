declare module "../../shared/browser-state.mjs" {
  export function parseStoredCount(raw: string | null): number;
  export function formatViewport(width: number, height: number): string;
  export function nextCount(
    current: number,
    action: "increment" | "decrement" | "reset" | number,
  ): number;
}

declare module "../../shared/ssr-html.mjs" {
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
}

declare module "../../../shared/browser-state.mjs" {
  export function parseStoredCount(raw: string | null): number;
  export function formatViewport(width: number, height: number): string;
  export function nextCount(
    current: number,
    action: "increment" | "decrement" | "reset" | number,
  ): number;
}

declare module "../../../shared/ssr-html.mjs" {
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
}
