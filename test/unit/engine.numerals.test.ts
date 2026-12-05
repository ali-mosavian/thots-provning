import assert from 'node:assert/strict';
import { test } from 'node:test';
import { numerals, tally } from '../../src/engine/numerals.ts';
import type { NumeralCanvas } from '../../src/engine/numerals.ts';

// how many signs were drawn, or false when nothing was
function drawn(numbers: number[]): number | false {
  let paths = 0;
  const nothing = () => {};
  const canvas: NumeralCanvas = {
    lineWidth: 0,
    beginPath: () => {
      paths++;
    },
    stroke: nothing,
    moveTo: nothing,
    lineTo: nothing,
    quadraticCurveTo: nothing,
    arc: nothing,
  };

  return numerals(canvas, numbers, 150, 164) && paths;
}

test('a number takes that many of each sign, ones first', () => {
  assert.deepEqual(tally(1203), [3, 0, 2, 1]);
});

test('a door says its numbers sign by sign: 47 is four heel bones and seven strokes', () => {
  assert.equal(drawn([47, 38]), 4 + 7 + 3 + 8);
});

test('a number the script cannot write is not drawn', () => {
  assert.equal(drawn([12000]), false, 'a number the script cannot write was drawn anyway');
});
