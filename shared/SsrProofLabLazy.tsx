"use client";

import { Suspense, lazy, type ComponentProps } from "react";

const SsrProofLab = lazy(() =>
  import("./SsrProofLab").then((mod) => ({ default: mod.SsrProofLab })),
);

export function SsrProofLabLazy(props: ComponentProps<typeof SsrProofLab>) {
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
