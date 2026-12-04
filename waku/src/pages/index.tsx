import { Suspense } from 'react';
import * as reactDom from 'react-dom';
import { Link } from 'waku';
import { SsrProofLab } from '../components/ssr-proof-lab';
import { WithUseClient } from '../components/with-use-client';

export default async function HomePage() {
  const serverBrowserExportType = typeof (
    reactDom as { browser?: unknown }
  ).browser;

  return (
    <div className="flex flex-col gap-6">
      <title>use(browser()) — Waku</title>

      <header className="space-y-2 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
          <span className="rounded-full bg-zinc-900 px-2.5 py-1 text-white dark:bg-zinc-100 dark:text-zinc-900">
            Waku
          </span>
          <span className="rounded-full border border-zinc-300 px-2.5 py-1 text-zinc-600 dark:border-zinc-700 dark:text-zinc-300">
            RSC + SSR
          </span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight">
          React <code className="font-mono text-2xl">use(browser())</code>{' '}
          Comparison
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          This shell is rendered as a React Server Component. Components calling{' '}
          <code className="font-mono">use(browser())</code> suspend during SSR
          to emit their <code className="font-mono">&lt;Suspense&gt;</code>{' '}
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
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Client Component calling <code className="font-mono">use(browser())</code> inside{' '}
              <code className="font-mono">&lt;Suspense&gt;</code>.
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

        <section className="flex flex-col gap-4 rounded-xl border border-amber-200 bg-amber-50/50 p-5 shadow-xs dark:border-amber-900/60 dark:bg-amber-950/20">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold">
              Without <code className="font-mono text-base">&quot;use client&quot;</code>
            </h2>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              Server Components resolve <code className="font-mono">react-dom</code>{' '}
              under the <code className="font-mono">react-server</code>{' '}
              condition, which omits <code className="font-mono">browser()</code>.
            </p>
          </div>

          <dl className="rounded-lg border border-amber-200 bg-white/80 p-3 text-sm dark:border-amber-900/60 dark:bg-zinc-950/60">
            <div className="flex flex-wrap justify-between gap-2">
              <dt className="text-zinc-500 dark:text-zinc-400">
                Server Component <code className="font-mono">typeof reactDom.browser</code>
              </dt>
              <dd className="font-mono font-semibold text-amber-700 dark:text-amber-300">
                {serverBrowserExportType}
              </dd>
            </div>
          </dl>

          <p className="text-sm text-zinc-700 dark:text-zinc-300">
            Calling <code className="font-mono">use(browser())</code> in a
            Server Component throws{' '}
            <code className="font-mono">TypeError: browser is not a function</code>.
            Open the dynamic route below to trigger the live RSC failure.
          </p>

          <div>
            <Link
              to="/without-use-client"
              className="inline-flex items-center rounded-md border border-amber-400 bg-white px-3 py-1.5 text-sm font-medium text-amber-900 hover:bg-amber-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-amber-700 dark:bg-zinc-900 dark:text-amber-200 dark:hover:bg-amber-950/60"
            >
              Trigger /without-use-client in RSC →
            </Link>
          </div>
        </section>
      </div>

      <SsrProofLab
        frameworkName="Waku"
        expectFallbackCount={1}
        failureRoutes={[
          {
            path: '/without-use-client',
            kind: 'without-use-client',
            label: 'RSC missing browser()',
          },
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
    </div>
  );
}

export const getConfig = async () => {
  return {
    render: 'static',
  } as const;
};
