// The floors above and below the second: time.
// Answers worked out here from what the task shows, not from the method's own arithmetic.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { gen, make } from '../../src/math/index.ts';
import { said as spoken } from '../../src/math/time.ts';
import { matched, numbersIn, picOf, typedOf } from './helpers.ts';

const RUNS = 300;

test('time between two moments, in minutes', () => {
  for (let i = 0; i < RUNS; i++) {
    for (let l = 0; l < 2; l++) {
      const p = gen('timediff', l);
      const [h1, m1, h2, m2] = numbersIn(p.text);
      const [, h, m] = matched(p.result, /(\d+) h (\d+) min/);
      assert.equal(Number(h) * 60 + +m, h2 * 60 + m2 - h1 * 60 - m1, p.text);
      assert.ok(Number(m) < 60, `${p.text}: ${m} minutes written as minutes`);
    }
  }
});

test('the moment a stretch of time ends', () => {
  for (let i = 0; i < RUNS; i++) {
    const p = gen('timediff', 2);
    const [h1, m1, dh, dm] = numbersIn(p.text);
    const [, h, m] = matched(p.result, /(\d+)\.(\d+)/);
    assert.equal(Number(h) * 60 + +m, h1 * 60 + m1 + dh * 60 + dm, p.text);
    assert.ok(Number(m) < 60);
  }
});

test('a clock read off its face, and a time said in words, written the same way', () => {
  for (let i = 0; i < RUNS; i++) {
    const p = gen('clock', 0);
    const c = picOf(p, 'clock');
    assert.equal(typedOf(p), `${c.h}${String(c.m).padStart(2, '0')}`);
  }
});

test('morning and evening are twelve hours apart, to the minute', () => {
  for (let i = 0; i < RUNS; i++) {
    const p = gen('day24', 1);
    const [a, b] = matched(p.result, /\d+\.\d+/g).map(t => t.split('.').map(Number));
    assert.equal(Math.abs(a[0] - b[0]), 12, p.result);
    assert.equal(a[1], b[1], p.result);
  }
});

test('a time said in words', () => {
  const times: [h: number, m: number][] = [
    [2, 30],
    [11, 25],
    [12, 45],
    [3, 0],
    [9, 40],
    [6, 35],
  ];

  assert.deepEqual(
    times.map(t => spoken(...t)),
    ['halv tre', 'fem i halv tolv', 'kvart i ett', 'tre', 'tjugo i tio', 'fem över halv sju'],
  );
});

test('what is typed for a time of day, and for units of time', () => {
  assert.equal(typedOf(make('day24', 15, 0)), '1500');
  assert.equal(typedOf(make('day24', 19, 30, true)), '730');
  assert.equal(typedOf(make('timeunits', 1, 3)), '60180');
});
