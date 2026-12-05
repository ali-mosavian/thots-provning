// The floors above and below the second: charts, units and shapes.
// Answers worked out here from what the task shows, not from the method's own arithmetic.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { gen, make } from '../../src/math/index.ts';
import { numbersIn, picOf, plainNum, typedOf } from './helpers.ts';

const RUNS = 300;

// prettier-ignore
const BASE: Partial<Record<string, number>> = {
  mil: 1e7, km: 1e6, m: 1e3, dm: 100, cm: 10, mm: 1,
  l: 1e3, dl: 100, cl: 10, ml: 1,
  ton: 1e6, kg: 1e3, hg: 100, g: 1,
};

// one side of what a unit task states, in the smallest unit
function amount(side: string): number {
  let sign = 1;
  let sum = 0;

  for (const [, op, n, unit] of plainNum(side).matchAll(/([+−])?\s*(\d+) ([a-z]+)/g)) {
    if (op) sign = op == '+' ? 1 : -1;
    sum += sign * Number(n) * (BASE[unit] ?? NaN);
  }
  return sum;
}

test('a chart read by its bars', () => {
  for (let i = 0; i < RUNS; i++) {
    for (let l = 0; l < 3; l++) {
      const p = gen('chart', l);
      const c = picOf(p, 'bars');
      const story = p.layout.story ?? '';
      const [a, b] = c.names
        .filter(n => story.includes(` ${n}`))
        .sort((x, y) => story.indexOf(` ${x}`) - story.indexOf(` ${y}`))
        .map(n => c.vals[c.names.indexOf(n)]);

      assert.equal(p.ans, /fler/.test(story) ? a - b : /tillsammans/.test(story) ? a + b : a, story);
      assert.ok(
        c.vals.every(v => v % c.step == 0),
        'a bar ends between two lines',
      );
    }
  }
});

test('a mean is the sum shared evenly, and comes out whole', () => {
  for (let i = 0; i < RUNS; i++) {
    for (let l = 0; l < 3; l++) {
      const p = gen('mean', l);
      const v = numbersIn(p.text);
      assert.equal(p.ans, v.reduce((x, y) => x + y) / v.length, p.text);
      assert.ok(Number.isInteger(p.ans), p.text);
    }
  }
});

test('every unit task: both sides of what it states weigh the same in the smallest unit', () => {
  for (let i = 0; i < RUNS; i++) {
    for (const id of ['length', 'lensum', 'volume', 'volsum', 'weight', 'wsum']) {
      for (let l = 0; l < 3; l++) {
        const p = gen(id, l);
        const [left, right] = p.result.split(' = ');
        assert.equal(amount(left), amount(right), `${id}/${l}: ${p.result}`);
        assert.ok(amount(left) > 0, p.result);
      }
    }
  }
});

test('a perimeter is all four sides', () => {
  for (let i = 0; i < RUNS; i++) {
    const p = gen('perimeter', 0);
    const r = picOf(p, 'rect');
    assert.equal(p.ans, r.w + r.h + r.w + r.h);
  }
});

test('an area is its tiles, counted', () => {
  for (let i = 0; i < RUNS; i++) {
    const p = gen('area', 0);
    const r = picOf(p, 'rect');

    let tiles = 0;
    for (let x = 0; x < r.w; x++) {
      for (let y = 0; y < r.h; y++) tiles++;
    }
    assert.equal(p.ans, tiles);
  }
});

test('a stretch on the measuring rod is from where it begins to where it ends', () => {
  for (let i = 0; i < RUNS; i++) {
    const p = gen('ruler', 2);
    const r = picOf(p, 'ruler');
    const [cm, mm = 0] = numbersIn(p.result);
    assert.equal(cm * 10 + mm, r.to - (r.from ?? NaN), p.result);
  }
});

test('a turned square still has four sides, four corners and four right angles', () => {
  assert.equal(typedOf(make('shapes', 'vriden')), '444');
});
