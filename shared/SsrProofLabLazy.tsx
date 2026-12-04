// @ts-nocheck — resolved against each app's React types via the bundler.
"use client";

import { Suspense, lazy } from "react";

const SsrProofLab = lazy(() =>
  import("./SsrProofLab").then((mod) => ({ default: mod.SsrProofLab })),
);

/** @param {Record<string, unknown>} props */
export function SsrProofLabLazy(props) {
  return (
    <Suspense
      fallback={
        <p role="status" className="text-sm text-zinc-700 dark:text-zinc-300">
          Loading SSR Proof Lab…
        </p>
      }
    >
      <SsrProofLab {...props} />
    </Suspense>
  );
}
