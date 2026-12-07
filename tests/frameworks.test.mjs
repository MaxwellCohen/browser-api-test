import assert from 'node:assert/strict';
import test from 'node:test';
import {
  FRAMEWORKS,
  formatComparisonMarkdown,
  frameworkDevUrl,
  getFramework,
} from '../shared/frameworks.mjs';

test('FRAMEWORKS covers the four comparison targets on fixed ports', () => {
  assert.equal(FRAMEWORKS.length, 4);
  assert.deepEqual(
    FRAMEWORKS.map((fw) => [fw.id, fw.port]),
    [
      ['app-router', 3001],
      ['pages-router', 3002],
      ['tanstack-start', 3003],
      ['waku', 3004],
    ],
  );
  assert.equal(getFramework('waku').label, 'Waku');
  assert.equal(frameworkDevUrl(3001), 'http://localhost:3001/');
  assert.equal(frameworkDevUrl(3001, '127.0.0.1'), 'http://127.0.0.1:3001/');
});

test('formatComparisonMarkdown renders a stable table', () => {
  const md = formatComparisonMarkdown([
    {
      id: 'app-router',
      label: 'Next.js App Router',
      reachable: true,
      homePassed: true,
      fallbackCount: 1,
      detail: 'ok',
    },
    {
      id: 'waku',
      label: 'Waku',
      reachable: false,
      detail: 'connection refused',
    },
  ]);
  assert.match(md, /Next\.js App Router/);
  assert.match(md, /\| yes \| pass \| 1 \|/);
  assert.match(md, /\| no \| — \| — \|/);
});
