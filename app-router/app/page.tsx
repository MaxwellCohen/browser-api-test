import { Suspense } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import * as reactDom from "react-dom";
import { WithUseClient } from "@/components/with-use-client";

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
  const serverBrowserExportType = typeof (
    reactDom as { browser?: unknown }
  ).browser;

  return (
    <main
      id="main-content"
      className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-6 py-10"
    >
      <header className="space-y-2 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
          <span className="rounded-full bg-zinc-900 px-2.5 py-1 text-white dark:bg-zinc-100 dark:text-zinc-900">
            Next.js App Router
          </span>
          <span className="rounded-full border border-zinc-300 px-2.5 py-1 text-zinc-700 dark:border-zinc-700 dark:text-zinc-300">
            RSC + SSR
          </span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight">
          React <code className="font-mono text-2xl">use(browser())</code>{" "}
          Comparison
        </h1>
        <p className="text-sm text-zinc-700 dark:text-zinc-300">
          This shell is rendered on the server. Components calling{" "}
          <code className="font-mono">use(browser())</code> suspend during SSR
          to emit their <code className="font-mono">&lt;Suspense&gt;</code>{" "}
          fallback, then read browser-only APIs synchronously in the browser
          without hydration mismatches.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold">
              With <code className="font-mono text-base">&quot;use client&quot;</code>
            </h2>
            <p className="text-xs text-zinc-700 dark:text-zinc-300">
              Client Component calling{" "}
              <code className="font-mono">use(browser())</code> inside{" "}
              <code className="font-mono">&lt;Suspense&gt;</code>.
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

        <section className="flex flex-col gap-4 rounded-xl border border-amber-200 bg-amber-50/50 p-5 shadow-xs dark:border-amber-900/60 dark:bg-amber-950/20">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold">
              Without <code className="font-mono text-base">&quot;use client&quot;</code>
            </h2>
            <p className="text-xs text-zinc-700 dark:text-zinc-300">
              Server Components resolve <code className="font-mono">react-dom</code>{" "}
              under the <code className="font-mono">react-server</code>{" "}
              condition, which omits <code className="font-mono">browser()</code>.
            </p>
          </div>

          <dl className="rounded-lg border border-amber-200 bg-white/80 p-3 text-sm dark:border-amber-900/60 dark:bg-zinc-950/60">
            <div className="flex flex-wrap justify-between gap-2">
              <dt className="text-zinc-700 dark:text-zinc-300">
                Server Component{" "}
                <code className="font-mono">typeof reactDom.browser</code>
              </dt>
              <dd className="font-mono font-semibold text-amber-800 dark:text-amber-300">
                {serverBrowserExportType}
              </dd>
            </div>
          </dl>

          <p className="text-sm text-zinc-700 dark:text-zinc-300">
            Calling <code className="font-mono">use(browser())</code> in a
            Server Component throws{" "}
            <code className="font-mono">TypeError: browser is not a function</code>.
            Prefer the SSR Proof Lab below to probe this without navigating into
            a blank error page, or open the live route.
          </p>

          <div>
            <Link
              href="/without-use-client"
              className="inline-flex min-h-11 items-center rounded-md border border-amber-500 bg-white px-3 py-2 text-sm font-medium text-amber-950 hover:bg-amber-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 dark:border-amber-700 dark:bg-zinc-900 dark:text-amber-200 dark:hover:bg-amber-950/60"
            >
              Open /without-use-client (expect RSC error) →
            </Link>
          </div>
        </section>
      </div>

      <SsrProofLab
        frameworkName="Next.js App Router"
        expectFallbackCount={1}
        failureRoutes={[
          {
            path: "/without-use-client",
            kind: "without-use-client",
            label: "RSC missing browser()",
          },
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
  );
}
