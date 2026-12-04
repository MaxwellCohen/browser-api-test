"use client";

import Link from "next/link";

export default function WithoutUseClientError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-6 py-10">
      <section className="space-y-4 rounded-xl border border-red-200 bg-red-50/70 p-6 dark:border-red-900/60 dark:bg-red-950/30">
        <h1 className="text-xl font-bold text-red-900 dark:text-red-200">
          Expected RSC Error: <code className="font-mono">browser()</code>{" "}
          without <code className="font-mono">&quot;use client&quot;</code>
        </h1>
        <p className="text-sm text-red-800 dark:text-red-300">
          In Next.js App Router, components without{" "}
          <code className="font-mono">&quot;use client&quot;</code> are Server
          Components and resolve <code className="font-mono">react-dom</code>{" "}
          with the <code className="font-mono">react-server</code> export
          condition, where <code className="font-mono">browser</code> is not
          exported.
        </p>
        <div className="rounded-lg border border-red-200 bg-white/80 p-3 font-mono text-xs text-red-900 dark:border-red-900/60 dark:bg-zinc-950/60 dark:text-red-200">
          <p>{error.message}</p>
          {error.digest ? (
            <p className="mt-1 text-zinc-700 dark:text-zinc-300">
              digest: {error.digest}
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex min-h-11 items-center rounded-md border border-zinc-400 bg-white px-3 py-2 text-sm font-medium text-zinc-950 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-50 dark:hover:bg-zinc-800"
          >
            Retry render
          </button>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            ← Back to comparison
          </Link>
        </div>
      </section>
    </main>
  );
}
