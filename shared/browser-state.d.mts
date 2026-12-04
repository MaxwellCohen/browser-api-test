export function parseStoredCount(raw: string | null): number;
export function formatViewport(width: number, height: number): string;
export function nextCount(
  current: number,
  action: "increment" | "decrement" | "reset" | number,
): number;
export function formatColorScheme(matchesDark: boolean): "dark" | "light";
export function formatMotionPreference(
  prefersReducedMotion: boolean,
): "reduce" | "no-preference";
