import assert from 'node:assert/strict';
import { test } from 'node:test';
import { make } from '../../src/math/index.ts';
import { ringPath } from '../../src/ui/ring.ts';
import { boxOf, fracOf } from './helpers.ts';

test('the ring Thot draws: around two points it is a capsule, drawn clockwise from above the first point', () => {
  const points = [
    { x: 0, y: 0 },
    { x: 10, y: 0 },
  ];
  assert.equal(ringPath(points, 2), 'M0 -2L10 -2A2 2 0 0 1 10 2L0 2A2 2 0 0 1 0 -2Z');
});

test('kort division marks what the ring goes around: every digit of the dividend, the carry boxes, and the divisor for every column', () => {
  const [over, under] = fracOf(make('div', 975, 3));
  const divisor = boxOf(under[0]);
  assert.ok(
    over.every(c => boxOf(c)?.ring) && divisor?.ring && divisor.col == '*',
    'kort division does not mark its ring',
  );
});
