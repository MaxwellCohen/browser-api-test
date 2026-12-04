"use client";

import { Suspense, lazy } from "react";
import type { FailureRoute } from "./ssr-proof-lab-impl";

const SsrProofLabImpl = lazy(() =>
  import("./ssr-proof-lab-impl").then((mod) => ({ default: mod.SsrProofLab })),
);

export function SsrProofLab(props: {
  frameworkName: string;
  expectFallbackCount: number;
  failureRoutes?: FailureRoute[];
}) {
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
