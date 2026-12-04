import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatColorScheme,
  formatMotionPreference,
  formatViewport,
  nextCount,
  parseStoredCount,
} from '../shared/browser-state.mjs';

test('parseStoredCount handles null, empty, invalid, and valid values', () => {
  assert.equal(parseStoredCount(null), 0);
  assert.equal(parseStoredCount(''), 0);
  assert.equal(parseStoredCount('   '), 0);
  assert.equal(parseStoredCount('abc'), 0);
  assert.equal(parseStoredCount('12.9'), 12);
  assert.equal(parseStoredCount('  -3 '), -3);
  assert.equal(parseStoredCount('42'), 42);
});

test('formatViewport truncates and clamps non-finite sizes', () => {
  assert.equal(formatViewport(1280, 720), '1280 × 720');
  assert.equal(formatViewport(1280.9, 720.1), '1280 × 720');
  assert.equal(formatViewport(-10, Number.NaN), '0 × 0');
  assert.equal(formatViewport(Number.POSITIVE_INFINITY, 100), '0 × 100');
});

test('nextCount supports increment, decrement, reset, and absolute set', () => {
  assert.equal(nextCount(2, 'increment'), 3);
  assert.equal(nextCount(2, 'decrement'), 1);
  assert.equal(nextCount(2, 'reset'), 0);
  assert.equal(nextCount(2, 9), 9);
  assert.equal(nextCount(Number.NaN, 'increment'), 1);
  assert.equal(nextCount(2, 'noop'), 2);
  assert.equal(nextCount(2, Number.NaN), 2);
});

test('formatColorScheme and formatMotionPreference map matchMedia booleans', () => {
  assert.equal(formatColorScheme(true), 'dark');
  assert.equal(formatColorScheme(false), 'light');
  assert.equal(formatMotionPreference(true), 'reduce');
  assert.equal(formatMotionPreference(false), 'no-preference');
});
