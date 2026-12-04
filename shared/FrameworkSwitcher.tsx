// @ts-nocheck — resolved against each app's React types via the bundler.
"use client";

import { useId } from "react";
import { FRAMEWORKS, frameworkDevUrl } from "./frameworks.mjs";

/** @typedef {import('./frameworks.mjs').FrameworkId} FrameworkId */

function siblingHostname() {
  if (typeof window === "undefined") return "127.0.0.1";
  const host = window.location.hostname;
  return host === "localhost" || host === "127.0.0.1" ? host : "127.0.0.1";
}

/** @param {{ current: FrameworkId }} props */
export function FrameworkSwitcher({ current }) {
  const headingId = useId();
  const hostname = siblingHostname();

  return (
    <nav
      aria-labelledby={headingId}
      className="rounded-xl border border-zinc-300 bg-white p-4 shadow-xs dark:border-zinc-700 dark:bg-zinc-900"
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <h2
          id={headingId}
          className="text-sm font-semibold text-zinc-950 dark:text-zinc-50"
        >
          Compare frameworks
        </h2>
        <p className="text-xs text-zinc-700 dark:text-zinc-300">
          Opens the matching <code className="font-mono">dev:all</code> port
          (3001–3004) on this host.
        </p>
      </div>
      <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {FRAMEWORKS.map((fw) => {
          const isCurrent = fw.id === current;
          const href = frameworkDevUrl(fw.port, hostname);
          return (
            <li key={fw.id}>
              {isCurrent ? (
                <span
                  aria-current="page"
                  className="flex min-h-11 flex-col justify-center rounded-md border border-zinc-900 bg-zinc-900 px-3 py-2 text-sm text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                >
                  <span className="font-medium">{fw.shortLabel}</span>
                  <span className="text-xs opacity-80">{fw.model}</span>
                </span>
              ) : (
                <a
                  href={href}
                  className="flex min-h-11 flex-col justify-center rounded-md border border-zinc-400 px-3 py-2 text-sm text-zinc-950 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 dark:border-zinc-600 dark:text-zinc-50 dark:hover:bg-zinc-800"
                >
                  <span className="font-medium">{fw.shortLabel}</span>
                  <span className="text-xs text-zinc-700 dark:text-zinc-300">
                    :{fw.port} · {fw.model}
                  </span>
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
