# browser-api-test

Side-by-side comparison of React canary's `use(browser())` API (`import { browser } from 'react-dom'`) across four React frameworks:

| Framework | Directory | Dev Port | Rendering Model | `use(browser())` with `"use client"` | `use(browser())` without `"use client"` | Without `<Suspense>` (`/without-suspense`) |
| --- | --- | --- | --- | --- | --- | --- |
| Next.js App Router | `app-router/` | `3001` | RSC + SSR | Works (suspends on SSR, reads browser APIs on client) | Fails in RSC (`react-dom` under `react-server` omits `browser()`) — live demo at `/without-use-client` | SSR fails (HTTP 500 / `__next_error__`) |
| Next.js Pages Router | `pages-router/` | `3002` | SSR (No RSC) | Works | Works | SSR fails (HTTP 500) |
| TanStack Start | `tanstack-start/` | `3003` | Isomorphic SSR (No RSC) | Works | Works | SSR emits an empty recoverable hole (no fallback, no browser content) |
| Waku | `waku/` | `3004` | RSC + SSR | Works | Fails in RSC (`react-dom` under `react-server` omits `browser()`) — live demo at `/without-use-client` | SSR fails (HTTP 500: outside a Suspense boundary) |

## What each app demonstrates

1. **Server shell + `<Suspense>` fallback during SSR**: `use(browser())` throws a recoverable React marker (`Symbol.for('react.recoverable')`) during server rendering so React emits the `<Suspense>` fallback in the initial HTML without executing browser-only code on the server.
2. **Synchronous browser-only APIs on first client render**: After `use(browser())`, the shared `Counter` synchronously reads viewport size, `prefers-color-scheme`, `prefers-reduced-motion`, `window.location.href`, `navigator.language`, `Intl` time zone, online status, and `window.localStorage` without `typeof window` guards, `useEffect` flicker, or hydration mismatches.
3. **`"use client"` vs without `"use client"`**: Non-RSC frameworks (`pages-router`, `tanstack-start`) render both patterns live side by side on `/`. RSC frameworks (`app-router`, `waku`) probe `typeof reactDom.browser` on the server (`"undefined"`) and provide a dynamic `/without-use-client` route to reproduce the RSC error without breaking production builds.
4. **Interactive SSR Proof Lab**: Each home page includes a code-split client panel that re-fetches the current route (and intentional failure routes) as raw HTML, shows an SSR HTML excerpt, can copy a markdown report, and checks that Suspense fallbacks are present, browser-only panel text is absent, and failure routes surface the expected SSR/RSC error signals — without navigating into a blank error page.
5. **Framework switcher + compare CLI**: Every home page links the other `dev:all` ports (3001–3004). `npm run compare` boots production builds and prints a markdown SSR proof matrix; `npm run compare:live` probes already-running local ports.

## Commands

Install dependencies for all four apps:

```bash
npm run install:all
```

Run all four frameworks at once (color-prefixed logs, Ctrl+C stops every child):

```bash
npm run dev:all
```

Or start them individually on non-colliding ports:

```bash
npm run dev:app-router      # http://localhost:3001
npm run dev:pages-router    # http://localhost:3002
npm run dev:tanstack-start  # http://localhost:3003
npm run dev:waku            # http://localhost:3004
```

Print an SSR proof comparison matrix from production builds (or live `dev:all` ports):

```bash
npm run compare
npm run compare:live   # requires the four apps already listening on 3001–3004
```

Verify everything (typecheck, lint, production builds, SSR/RSC wire tests, and Playwright hydration E2E tests — requires Google Chrome on the host):

```bash
npm run check
```
