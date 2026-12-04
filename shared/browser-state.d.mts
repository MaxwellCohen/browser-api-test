export function parseStoredCount(raw: string | null): number;
export function formatViewport(width: number, height: number): string;
export function nextCount(
  current: number,
  action: "increment" | "decrement" | "reset" | number,
): number;
