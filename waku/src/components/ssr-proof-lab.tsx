// @ts-nocheck
"use client";

import { Suspense, lazy } from "react";

const SsrProofLabImpl = lazy(() =>
  import('./ssr-proof-lab-impl').then((mod) => ({ default: mod.SsrProofLab })),
);

/** @param {Record<string, unknown>} props */
export function SsrProofLab(props) {
  return (
    <Suspense
      fallback={
        <p role="status" className="text-sm text-zinc-700 dark:text-zinc-300">
          Loading SSR Proof Lab…
        </p>
      }
    >
      <SsrProofLabImpl {...props} />
    </Suspense>
  );
}
