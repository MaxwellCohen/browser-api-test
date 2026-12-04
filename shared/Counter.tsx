// @ts-nocheck — resolved against each app's React types via the bundler.
"use client";

import { useEffect, useId, useState } from "react";
import {
  formatColorScheme,
  formatMotionPreference,
  formatViewport,
  nextCount,
  parseStoredCount,
} from "./browser-state.mjs";

interface CounterProps {
  storageKey: string;
}

function readStoredCount(storageKey: string): number {
  try {
    return parseStoredCount(window.localStorage.getItem(storageKey));
  } catch {
    return 0;
  }
}

function readColorScheme(): string {
  return formatColorScheme(
    window.matchMedia("(prefers-color-scheme: dark)").matches,
  );
}

function readMotionPreference(): string {
  return formatMotionPreference(
    window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
}

export function Counter({ storageKey }: CounterProps) {
  const titleId = useId();
  const [count, setCount] = useState<number>(() => readStoredCount(storageKey));
  const [viewport, setViewport] = useState<string>(() =>
    formatViewport(window.innerWidth, window.innerHeight),
  );
  const [colorScheme, setColorScheme] = useState(readColorScheme);
  const [motionPreference, setMotionPreference] = useState(readMotionPreference);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [online, setOnline] = useState(() => navigator.onLine);
  const [activeStorageKey, setActiveStorageKey] = useState(storageKey);
  const url = window.location.href;
  const language = navigator.language;
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  if (storageKey !== activeStorageKey) {
    setActiveStorageKey(storageKey);
    setCount(readStoredCount(storageKey));
    setStorageError(null);
  }

  useEffect(() => {
    const handleResize = () =>
      setViewport(formatViewport(window.innerWidth, window.innerHeight));
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    const colorQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleColor = () => setColorScheme(formatColorScheme(colorQuery.matches));
    const handleMotion = () =>
      setMotionPreference(formatMotionPreference(motionQuery.matches));

    window.addEventListener("resize", handleResize);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    colorQuery.addEventListener("change", handleColor);
    motionQuery.addEventListener("change", handleMotion);
    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      colorQuery.removeEventListener("change", handleColor);
      motionQuery.removeEventListener("change", handleMotion);
    };
  }, []);

  const updateCount = (action: "increment" | "decrement" | "reset") => {
    setCount((prev) => {
      const value = nextCount(prev, action);
      try {
        window.localStorage.setItem(storageKey, String(value));
        setStorageError(null);
      } catch {
        setStorageError(
          "localStorage is unavailable (private mode or quota). Count is in-memory only.",
        );
      }
      return value;
    });
  };

  return (
    <div className="space-y-4" aria-labelledby={titleId}>
      <div
        id={titleId}
        role="status"
        className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200"
      >
        <span
          className="h-2 w-2 shrink-0 rounded-full bg-emerald-600 dark:bg-emerald-400"
          aria-hidden="true"
        />
        Browser APIs active (rendered on client only)
      </div>

      <dl className="grid grid-cols-1 gap-2 rounded-lg border border-zinc-300 bg-zinc-50 p-3 text-sm dark:border-zinc-700 dark:bg-zinc-950/60">
        <div className="flex flex-wrap justify-between gap-2">
          <dt className="text-zinc-700 dark:text-zinc-300">Viewport</dt>
          <dd className="font-mono text-zinc-950 dark:text-zinc-50">{viewport}</dd>
        </div>
        <div className="flex flex-wrap justify-between gap-2">
          <dt className="text-zinc-700 dark:text-zinc-300">Color scheme</dt>
          <dd
            className="font-mono text-zinc-950 dark:text-zinc-50"
            aria-live="polite"
          >
            {colorScheme}
          </dd>
        </div>
        <div className="flex flex-wrap justify-between gap-2">
          <dt className="text-zinc-700 dark:text-zinc-300">Reduced motion</dt>
          <dd
            className="font-mono text-zinc-950 dark:text-zinc-50"
            aria-live="polite"
          >
            {motionPreference}
          </dd>
        </div>
        <div className="flex flex-wrap justify-between gap-2">
          <dt className="text-zinc-700 dark:text-zinc-300">Language / TZ</dt>
          <dd className="font-mono text-zinc-950 dark:text-zinc-50">
            {language} ({timeZone})
          </dd>
        </div>
        <div className="flex flex-wrap justify-between gap-2">
          <dt className="text-zinc-700 dark:text-zinc-300">Online</dt>
          <dd
            className="font-mono text-zinc-950 dark:text-zinc-50"
            aria-live="polite"
          >
            {online ? "yes" : "no"}
          </dd>
        </div>
        <div className="flex flex-wrap justify-between gap-2">
          <dt className="text-zinc-700 dark:text-zinc-300">Location</dt>
          <dd
            className="max-w-full truncate font-mono text-zinc-950 dark:text-zinc-50"
            title={url}
          >
            {url}
          </dd>
        </div>
      </dl>

      <div className="flex flex-col gap-3 rounded-lg border border-zinc-300 p-3 dark:border-zinc-700 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs text-zinc-700 dark:text-zinc-300">
            localStorage counter (<code className="font-mono">{storageKey}</code>
            )
          </p>
          <p
            className="text-2xl font-semibold tabular-nums text-zinc-950 dark:text-zinc-50"
            aria-live="polite"
            aria-atomic="true"
          >
            Count: {count}
          </p>
          {storageError ? (
            <p role="alert" className="mt-1 text-xs text-amber-800 dark:text-amber-200">
              {storageError}
            </p>
          ) : null}
        </div>
        <div className="grid grid-cols-3 gap-2 sm:flex sm:items-center">
          <button
            type="button"
            onClick={() => updateCount("decrement")}
            aria-label="Decrement count"
            className="min-h-11 rounded-md border border-zinc-400 px-3 py-2 text-sm font-medium text-zinc-950 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 dark:border-zinc-600 dark:text-zinc-50 dark:hover:bg-zinc-800"
          >
            -1
          </button>
          <button
            type="button"
            onClick={() => updateCount("increment")}
            aria-label="Increment count"
            className="min-h-11 rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Increment
          </button>
          <button
            type="button"
            onClick={() => updateCount("reset")}
            aria-label="Reset count"
            className="min-h-11 rounded-md border border-zinc-400 px-3 py-2 text-sm font-medium text-zinc-950 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 dark:border-zinc-600 dark:text-zinc-50 dark:hover:bg-zinc-800"
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}
