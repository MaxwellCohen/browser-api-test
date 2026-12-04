'use client';

import { useEffect, useState } from 'react';

interface CounterProps {
  storageKey: string;
}

function readStoredCount(storageKey: string): number {
  try {
    const raw = window.localStorage.getItem(storageKey);
    const parsed = raw === null ? 0 : Number.parseInt(raw, 10);
    return Number.isFinite(parsed) ? parsed : 0;
  } catch {
    return 0;
  }
}

function readViewport(): string {
  return `${window.innerWidth} × ${window.innerHeight}`;
}

export function Counter({ storageKey }: CounterProps) {
  const [count, setCount] = useState<number>(() => readStoredCount(storageKey));
  const [viewport, setViewport] = useState<string>(() => readViewport());
  const url = window.location.href;
  const language = navigator.language;
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  useEffect(() => {
    const handleResize = () => setViewport(readViewport());
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const updateCount = (next: number) => {
    setCount(next);
    try {
      window.localStorage.setItem(storageKey, String(next));
    } catch {
      // Ignore storage errors (e.g. private browsing quota limits).
    }
  };

  return (
    <div className="space-y-4">
      <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
        <span
          className="h-2 w-2 rounded-full bg-emerald-500"
          aria-hidden="true"
        />
        Browser APIs active (rendered on client only)
      </div>

      <dl className="grid grid-cols-1 gap-2 rounded-lg border border-zinc-200 bg-zinc-50 p-3 text-sm dark:border-zinc-800 dark:bg-zinc-950/60">
        <div className="flex flex-wrap justify-between gap-2">
          <dt className="text-zinc-500 dark:text-zinc-400">Viewport</dt>
          <dd className="font-mono text-zinc-900 dark:text-zinc-100">
            {viewport}
          </dd>
        </div>
        <div className="flex flex-wrap justify-between gap-2">
          <dt className="text-zinc-500 dark:text-zinc-400">Language / TZ</dt>
          <dd className="font-mono text-zinc-900 dark:text-zinc-100">
            {language} ({timeZone})
          </dd>
        </div>
        <div className="flex flex-wrap justify-between gap-2">
          <dt className="text-zinc-500 dark:text-zinc-400">Location</dt>
          <dd
            className="truncate font-mono text-zinc-900 dark:text-zinc-100"
            title={url}
          >
            {url}
          </dd>
        </div>
      </dl>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
        <div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            localStorage counter (<code className="font-mono">{storageKey}</code>
            )
          </p>
          <p className="text-2xl font-semibold tabular-nums" aria-live="polite">
            Count: {count}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => updateCount(count - 1)}
            aria-label="Decrement count"
            className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm font-medium hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            -1
          </button>
          <button
            type="button"
            onClick={() => updateCount(count + 1)}
            aria-label="Increment count"
            className="rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Increment
          </button>
          <button
            type="button"
            onClick={() => updateCount(0)}
            aria-label="Reset count"
            className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm font-medium hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}
