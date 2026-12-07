/**
 * Canonical framework metadata for switcher UI, compare CLI, and docs.
 * Ports match `npm run dev:all` / root package.json scripts.
 */

/** @typedef {'app-router' | 'pages-router' | 'tanstack-start' | 'waku'} FrameworkId */

/**
 * @type {ReadonlyArray<{
 *   id: FrameworkId,
 *   label: string,
 *   shortLabel: string,
 *   port: number,
 *   model: string,
 *   expectFallbackCount: number,
 *   failureRoutes: Array<{ path: string, kind: 'without-use-client' | 'without-suspense', label: string }>,
 * }>}
 */
export const FRAMEWORKS = Object.freeze([
  {
    id: 'app-router',
    label: 'Next.js App Router',
    shortLabel: 'App Router',
    port: 3001,
    model: 'RSC + SSR',
    expectFallbackCount: 1,
    failureRoutes: [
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
    ],
  },
  {
    id: 'pages-router',
    label: 'Next.js Pages Router',
    shortLabel: 'Pages Router',
    port: 3002,
    model: 'SSR (No RSC)',
    expectFallbackCount: 2,
    failureRoutes: [
      {
        path: '/without-suspense',
        kind: 'without-suspense',
        label: 'Missing Suspense boundary',
      },
    ],
  },
  {
    id: 'tanstack-start',
    label: 'TanStack Start',
    shortLabel: 'TanStack',
    port: 3003,
    model: 'Isomorphic SSR',
    expectFallbackCount: 2,
    failureRoutes: [
      {
        path: '/without-suspense',
        kind: 'without-suspense',
        label: 'Missing Suspense boundary',
      },
    ],
  },
  {
    id: 'waku',
    label: 'Waku',
    shortLabel: 'Waku',
    port: 3004,
    model: 'RSC + SSR',
    expectFallbackCount: 1,
    failureRoutes: [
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
    ],
  },
]);

/**
 * @param {FrameworkId} id
 */
export function getFramework(id) {
  const found = FRAMEWORKS.find((fw) => fw.id === id);
  if (!found) throw new Error(`Unknown framework: ${id}`);
  return found;
}

/**
 * Defaults to `localhost` because the Vite-based dev servers (TanStack Start,
 * Waku) listen on IPv6 loopback only, so `127.0.0.1` cannot reach them.
 * @param {number} port
 * @param {string} [hostname]
 */
export function frameworkDevUrl(port, hostname = 'localhost') {
  return `http://${hostname}:${port}/`;
}

/**
 * @param {Array<{
 *   id: string,
 *   label: string,
 *   reachable: boolean,
 *   homePassed?: boolean,
 *   fallbackCount?: number,
 *   detail?: string,
 * }>} rows
 */
export function formatComparisonMarkdown(rows) {
  const lines = [
    '| Framework | Reachable | Home SSR proof | Fallbacks | Notes |',
    '| --- | --- | --- | --- | --- |',
  ];
  for (const row of rows) {
    lines.push(
      `| ${row.label} | ${row.reachable ? 'yes' : 'no'} | ${
        row.reachable ? (row.homePassed ? 'pass' : 'fail') : '—'
      } | ${row.reachable ? String(row.fallbackCount ?? '—') : '—'} | ${
        row.detail ?? ''
      } |`,
    );
  }
  return `${lines.join('\n')}\n`;
}
