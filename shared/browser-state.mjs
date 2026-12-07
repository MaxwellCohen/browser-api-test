/**
 * Pure helpers for browser-panel state. Kept dependency-free so Node tests and
 * browser bundles can both import them.
 */

/**
 * @param {string | null} raw
 * @returns {number}
 */
export function parseStoredCount(raw) {
  if (raw == null) return 0;
  const trimmed = String(raw).trim();
  if (trimmed === '') return 0;
  const parsed = Number.parseInt(trimmed, 10);
  if (!Number.isFinite(parsed)) return 0;
  return parsed;
}

/**
 * @param {number} width
 * @param {number} height
 * @returns {string}
 */
export function formatViewport(width, height) {
  const w = Number.isFinite(width) ? Math.max(0, Math.trunc(width)) : 0;
  const h = Number.isFinite(height) ? Math.max(0, Math.trunc(height)) : 0;
  return `${w} × ${h}`;
}

/**
 * @param {number} current
 * @param {'increment' | 'decrement' | 'reset' | number} action
 * @returns {number}
 */
export function nextCount(current, action) {
  const base = Number.isFinite(current) ? current : 0;
  if (action === 'increment') return base + 1;
  if (action === 'decrement') return base - 1;
  if (action === 'reset') return 0;
  if (typeof action === 'number' && Number.isFinite(action)) return action;
  return base;
}

/**
 * @param {boolean} matchesDark
 * @returns {'dark' | 'light'}
 */
export function formatColorScheme(matchesDark) {
  return matchesDark ? 'dark' : 'light';
}

/**
 * @param {boolean} prefersReducedMotion
 * @returns {'reduce' | 'no-preference'}
 */
export function formatMotionPreference(prefersReducedMotion) {
  return prefersReducedMotion ? 'reduce' : 'no-preference';
}
