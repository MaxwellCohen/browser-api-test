import { Suspense } from 'react';
import { Link, createFileRoute } from '@tanstack/react-router';
import { SsrProofLab } from '../components/SsrProofLab';
import { WithUseClient } from '../components/with-use-client';
import { WithoutUseClient } from '../components/without-use-client';

export const Route = createFileRoute('/')({ component: Home });

function Home() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-6 py-10">
      <header className="space-y-2 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
          <span className="rounded-full bg-zinc-900 px-2.5 py-1 text-white dark:bg-zinc-100 dark:text-zinc-900">
            TanStack Start
          </span>
          <span className="rounded-full border border-zinc-300 px-2.5 py-1 text-zinc-600 dark:border-zinc-700 dark:text-zinc-300">
            Isomorphic SSR (No RSC)
          </span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight">
          React <code className="font-mono text-2xl">use(browser())</code>{' '}
          Comparison
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          TanStack Start renders routes isomorphically without a{' '}
          <code className="font-mono">react-server</code> module boundary by
          default, so <code className="font-mono">browser()</code> is available
          both with and without <code className="font-mono">&quot;use client&quot;</code>.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold">
              With <code className="font-mono text-base">&quot;use client&quot;</code>
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Directive is ignored in isomorphic SSR; suspends on the server and
              renders live browser APIs on the client.
            </p>
          </div>
          <Suspense
            fallback={
              <div className="rounded-lg border border-dashed border-zinc-300 p-4 text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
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
              Without <code className="font-mono text-base">&quot;use client&quot;</code>
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Works identically without <code className="font-mono">&quot;use client&quot;</code>{' '}
              in TanStack Start&apos;s standard SSR pipeline.
            </p>
          </div>
          <Suspense
            fallback={
              <div className="rounded-lg border border-dashed border-zinc-300 p-4 text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
                from server... (waiting for browser)
              </div>
            }
          >
            <WithoutUseClient />
          </Suspense>
        </section>
      </div>

      <SsrProofLab
        frameworkName="TanStack Start"
        expectFallbackCount={2}
        failureRoutes={[
          {
            path: '/without-suspense',
            kind: 'without-suspense',
            label: 'Missing Suspense boundary',
          },
        ]}
      />

      <nav className="border-t border-zinc-200 pt-4 text-sm dark:border-zinc-800">
        <Link
          to="/without-suspense"
          className="font-medium text-blue-600 underline hover:text-blue-700 dark:text-blue-400"
        >
          Also try /without-suspense (missing &lt;Suspense&gt; boundary) →
        </Link>
      </nav>
    </main>
  );
}
