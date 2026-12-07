import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { ROOT } from './helpers.mjs';

// Waku RSC builds cannot resolve `react` from shared TSX, so Waku vendors copies. Keep them
// byte-identical to shared/ apart from the helper import path.
const VENDORED = [
  ['shared/Counter.tsx', 'waku/src/components/counter.tsx'],
  ['shared/FrameworkSwitcher.tsx', 'waku/src/components/framework-switcher.tsx'],
  ['shared/SsrProofLab.tsx', 'waku/src/components/ssr-proof-lab-impl.tsx'],
];

for (const [sharedPath, wakuPath] of VENDORED) {
  test(`${wakuPath} matches ${sharedPath}`, () => {
    const shared = readFileSync(path.join(ROOT, sharedPath), 'utf8');
    const waku = readFileSync(path.join(ROOT, wakuPath), 'utf8');
    assert.equal(
      waku.replaceAll('"../../../shared/', '"./'),
      shared,
      `Apply the same change to both ${sharedPath} and ${wakuPath}`,
    );
  });
}
