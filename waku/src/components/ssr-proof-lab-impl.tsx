"use client";

import { useId, useState } from "react";
import {
  analyzeFailureProbe,
  analyzeSsrHtml,
  excerptSsrHtml,
  formatProofReportMarkdown,
} from "../../../shared/ssr-html.mjs";

export type FailureRoute = {
  path: string;
  kind: "without-use-client" | "without-suspense";
  label: string;
};

type HomeAnalysis = ReturnType<typeof analyzeSsrHtml>;
type FailureAnalysis = ReturnType<typeof analyzeFailureProbe> & {
  path: string;
  label: string;
};

type LabState =
  | { status: "idle" }
  | { status: "running" }
  | {
      status: "ready";
      home: HomeAnalysis;
      failures: FailureAnalysis[];
      htmlExcerpt: string;
      fetchedAt: string;
    }
  | { status: "error"; message: string };

export function SsrProofLab({
  frameworkName,
  expectFallbackCount,
  failureRoutes = [],
}: {
  frameworkName: string;
  expectFallbackCount: number;
  failureRoutes?: FailureRoute[];
}) {
  const headingId = useId();
  const previewId = useId();
  const [state, setState] = useState<LabState>({ status: "idle" });
  const [copyStatus, setCopyStatus] = useState<string | null>(null);

  const runProof = async () => {
    setCopyStatus(null);
    setState({ status: "running" });
    try {
      const homeRes = await fetch(window.location.pathname, {
        cache: "no-store",
        headers: { Accept: "text/html" },
      });
      const homeHtml = await homeRes.text();
      const home = analyzeSsrHtml(homeHtml, { expectFallbackCount });

      const failures: FailureAnalysis[] = [];
      for (const route of failureRoutes) {
        const res = await fetch(route.path, {
          cache: "no-store",
          headers: { Accept: "text/html" },
        });
        const html = await res.text();
        failures.push({
          path: route.path,
          label: route.label,
          ...analyzeFailureProbe({ status: res.status, html }, route.kind),
        });
      }

      setState({
        status: "ready",
        home,
        failures,
        htmlExcerpt: excerptSsrHtml(homeHtml),
        fetchedAt: new Date().toLocaleTimeString(),
      });
    } catch (error) {
      setState({
        status: "error",
        message:
          error instanceof Error
            ? error.message
            : "Failed to fetch SSR HTML for analysis",
      });
    }
  };

  const copyReport = async () => {
    if (state.status !== "ready") return;
    const markdown = formatProofReportMarkdown({
      frameworkName,
      fetchedAt: state.fetchedAt,
      home: state.home,
      failures: state.failures,
    });
    try {
      await navigator.clipboard.writeText(markdown);
      setCopyStatus("Copied markdown report to clipboard.");
    } catch {
      setCopyStatus(
        "Clipboard unavailable — select the SSR HTML excerpt instead.",
      );
    }
  };

  return (
    <section
      aria-labelledby={headingId}
      className="rounded-xl border border-zinc-300 bg-white p-5 shadow-xs dark:border-zinc-700 dark:bg-zinc-900"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <h2
            id={headingId}
            className="text-lg font-semibold text-zinc-950 dark:text-zinc-50"
          >
            SSR Proof Lab
          </h2>
          <p className="text-sm text-zinc-700 dark:text-zinc-300">
            Re-fetch this {frameworkName} page as raw HTML and verify that{" "}
            <code className="font-mono">use(browser())</code> suspended on the
            server (fallback present, browser panel absent). Optionally probe
            intentional failure routes without navigating into a blank error
            page.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void runProof()}
          disabled={state.status === "running"}
          aria-busy={state.status === "running"}
          className="min-h-11 shrink-0 rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-blue-500 dark:hover:bg-blue-400 dark:focus-visible:outline-blue-300"
        >
          {state.status === "running" ? "Fetching SSR HTML…" : "Run SSR proof"}
        </button>
      </div>

      {state.status === "idle" ? (
        <p role="status" className="mt-4 text-sm text-zinc-700 dark:text-zinc-300">
          No proof yet. Run the check to compare SSR HTML against the hydrated
          UI you see above.
        </p>
      ) : null}

      {state.status === "running" ? (
        <p role="status" className="mt-4 text-sm text-zinc-700 dark:text-zinc-300">
          Fetching and analyzing SSR HTML…
        </p>
      ) : null}

      {state.status === "error" ? (
        <p role="alert" className="mt-4 text-sm text-red-800 dark:text-red-200">
          {state.message}
        </p>
      ) : null}

      {state.status === "ready" ? (
        <div className="mt-4 space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-zinc-700 dark:text-zinc-300">
              Last fetch: {state.fetchedAt}
            </p>
            <button
              type="button"
              onClick={() => void copyReport()}
              className="inline-flex min-h-11 items-center rounded-md border border-zinc-400 px-3 py-2 text-sm font-medium text-zinc-950 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 dark:border-zinc-600 dark:text-zinc-50 dark:hover:bg-zinc-800"
            >
              Copy markdown report
            </button>
          </div>
          {copyStatus ? (
            <p role="status" className="text-sm text-zinc-700 dark:text-zinc-300">
              {copyStatus}
            </p>
          ) : null}
          <div>
            <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              Home `/` SSR checks
            </h3>
            <ul className="mt-2 space-y-2">
              {state.home.checks.map((check) => (
                <li
                  key={check.id}
                  className="flex items-start gap-2 rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700"
                >
                  <span
                    className={
                      check.ok
                        ? "font-semibold text-emerald-800 dark:text-emerald-300"
                        : "font-semibold text-red-800 dark:text-red-300"
                    }
                  >
                    {check.ok ? "Pass" : "Fail"}
                  </span>
                  <span className="text-zinc-800 dark:text-zinc-200">
                    {check.detail}
                  </span>
                </li>
              ))}
            </ul>
            <p
              className={`mt-2 text-sm font-medium ${
                state.home.passed
                  ? "text-emerald-800 dark:text-emerald-300"
                  : "text-red-800 dark:text-red-300"
              }`}
              role="status"
            >
              {state.home.passed
                ? "Home SSR proof passed."
                : "Home SSR proof failed."}
            </p>
          </div>

          <div>
            <h3
              id={previewId}
              className="text-sm font-semibold text-zinc-950 dark:text-zinc-50"
            >
              SSR HTML excerpt
            </h3>
            <pre
              aria-labelledby={previewId}
              className="mt-2 max-h-48 overflow-auto rounded-md border border-zinc-300 bg-zinc-50 p-3 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            >
              {state.htmlExcerpt}
            </pre>
          </div>

          {state.failures.length > 0 ? (
            <div>
              <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                Failure-route probes
              </h3>
              <ul className="mt-2 space-y-2">
                {state.failures.map((failure) => (
                  <li
                    key={failure.path}
                    className="rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-zinc-950 dark:text-zinc-50">
                        {failure.path}
                      </span>
                      <span className="text-zinc-600 dark:text-zinc-400">
                        ({failure.label})
                      </span>
                      <span className="font-mono text-zinc-700 dark:text-zinc-300">
                        HTTP {failure.status}
                      </span>
                      <span
                        className={
                          failure.ok
                            ? "font-semibold text-emerald-800 dark:text-emerald-300"
                            : "font-semibold text-red-800 dark:text-red-300"
                        }
                      >
                        {failure.ok ? "Expected failure detected" : "Unexpected"}
                      </span>
                    </div>
                    <p className="mt-1 text-zinc-700 dark:text-zinc-300">
                      {failure.detail}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
