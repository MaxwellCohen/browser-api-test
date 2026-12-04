import { Suspense } from "react";
import dynamic from "next/dynamic";
import Head from "next/head";
import Link from "next/link";
import { WithUseClient } from "@/components/with-use-client";
import { WithoutUseClient } from "@/components/without-use-client";

const SsrProofLab = dynamic(
  () =>
    import("@/components/SsrProofLab").then((mod) => ({
      default: mod.SsrProofLab,
    })),
  {
    ssr: false,
    loading: () => (
      <p role="status" className="text-sm text-zinc-700 dark:text-zinc-300">
        Loading SSR Proof Lab…
      </p>
    ),
  },
);

export default function Home() {
  return (
    <>
      <Head>
        <title>use(browser()) — Next.js Pages Router</title>
        <meta
          name="description"
          content="Comparing React's use(browser()) API with and without 'use client' in Next.js Pages Router."
        />
      </Head>

      <main
        id="main-content"
        className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-6 py-10"
      >
        <header className="space-y-2 border-b border-zinc-200 pb-6 dark:border-zinc-800">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
            <span className="rounded-full bg-zinc-900 px-2.5 py-1 text-white dark:bg-zinc-100 dark:text-zinc-900">
              Next.js Pages Router
            </span>
            <span className="rounded-full border border-zinc-300 px-2.5 py-1 text-zinc-700 dark:border-zinc-700 dark:text-zinc-300">
              SSR (No RSC)
            </span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">
            React <code className="font-mono text-2xl">use(browser())</code>{" "}
            Comparison
          </h1>
          <p className="text-sm text-zinc-700 dark:text-zinc-300">
            Because Pages Router does not use React Server Components,{" "}
            <code className="font-mono">react-dom</code> always resolves the
            client/SSR entry where <code className="font-mono">browser()</code>{" "}
            is exported. Both patterns suspend on the server and hydrate with
            live browser APIs.
          </p>
        </header>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <section className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
            <div className="space-y-1">
              <h2 className="text-lg font-semibold">
                With{" "}
                <code className="font-mono text-base">&quot;use client&quot;</code>
              </h2>
              <p className="text-xs text-zinc-700 dark:text-zinc-300">
                Directive is a no-op in Pages Router; suspends during SSR and
                renders in the browser.
              </p>
            </div>
            <Suspense
              fallback={
                <div
                  role="status"
                  className="rounded-lg border border-dashed border-zinc-400 p-4 text-sm text-zinc-700 dark:border-zinc-600 dark:text-zinc-300"
                >
                  from server... (waiting for browser)
                </div>
              }
            >
              <WithUseClient />
            </Suspense>
          </section>

          <section className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
            <div className="space-y-1">
              <h2 className="text-lg font-semibold">
                Without{" "}
                <code className="font-mono text-base">&quot;use client&quot;</code>
              </h2>
              <p className="text-xs text-zinc-700 dark:text-zinc-300">
                Works identically without{" "}
                <code className="font-mono">&quot;use client&quot;</code>{" "}
                because no <code className="font-mono">react-server</code>{" "}
                boundary exists.
              </p>
            </div>
            <Suspense
              fallback={
                <div
                  role="status"
                  className="rounded-lg border border-dashed border-zinc-400 p-4 text-sm text-zinc-700 dark:border-zinc-600 dark:text-zinc-300"
                >
                  from server... (waiting for browser)
                </div>
              }
            >
              <WithoutUseClient />
            </Suspense>
          </section>
        </div>

        <SsrProofLab
          frameworkName="Next.js Pages Router"
          expectFallbackCount={2}
          failureRoutes={[
            {
              path: "/without-suspense",
              kind: "without-suspense",
              label: "Missing Suspense boundary",
            },
          ]}
        />

        <nav
          aria-label="Intentional failure demos"
          className="space-y-2 border-t border-zinc-200 pt-4 text-sm dark:border-zinc-800"
        >
          <p className="text-zinc-700 dark:text-zinc-300">
            Live failure routes can leave a blank HTTP 500 page. Prefer the SSR
            Proof Lab above when you only need the classification result.
          </p>
          <Link
            href="/without-suspense"
            className="inline-flex min-h-11 items-center font-medium text-blue-800 underline hover:text-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 dark:text-blue-300 dark:hover:text-blue-200"
          >
            Open /without-suspense (missing &lt;Suspense&gt; boundary) →
          </Link>
        </nav>
      </main>
    </>
  );
}
