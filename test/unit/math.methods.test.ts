import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chain } from '../../src/math/core.ts';
import { METHODS, gen, make } from '../../src/math/index.ts';
import type { Problem } from '../../src/math/types.ts';
import { TRUTH, sound, valueAt } from './helpers.ts';

const RUNS = 300;

test('every method, at every level: the taught steps are accepted and the stored answer is right', () => {
  for (const [id, m] of METHODS) {
    for (let l = 0; l < m.levels.length; l++) {
      for (let i = 0; i < RUNS; i++) {
        const p = gen(id, l);
        const tag = `${id}/${l} ${p.text}`;
        for (const q of chain(p)) sound(q, tag);

        const truth = TRUTH[id];
        if (truth) assert.equal(p.ans, truth(p.text), `${tag}: stored answer`);
      }
    }
  }
});

test('the chained and the worded ones, checked against their own definitions', () => {
  for (let i = 0; i < RUNS; i++) {
    const p = gen('mulsteps', 1);
    const [a, , m, op, c] = p.text.split(' ');
    const first = Number(a) * Number(m);
    assert.equal(p.final, op == '+' ? first + Number(c) : first - Number(c), p.text);

    const e = gen('eq', i % 2);
    const [lhs, rhs] = e.text.split(' = ');
    assert.equal(valueAt(lhs, e.ans), +rhs, e.text);
  }
});

// Nothing checked the digits of an addition on their own: the boxes could expect a wrong digit and every test still passed.
test('addition: each column added by hand, with what was carried, is the digit written', () => {
  for (let i = 0; i < RUNS; i++) {
    const p = gen('add', 2);
    const width = Object.keys(p.exp).filter(id => id.startsWith('r')).length;
    const [top, bot] = p.text
      .split(' + ')
      .map(n => [...n.replace(/\D/g, '').padStart(width, '0')].map(Number));

    let carry = 0;
    for (let c = width - 1; c >= 0; c--) {
      const sum = top[c] + bot[c] + carry;
      assert.equal(p.exp['r' + c], String(sum % 10), p.text);
      carry = Math.floor(sum / 10);
    }
  }
});

test('subtraction: what stands above each column after the växling, minus what stands below, is the digit written', () => {
  for (let i = 0; i < RUNS; i++) {
    const p = gen('sub', 2);
    const [a, b] = p.text.split(' − ');
    const bot = [...b.padStart(a.length, '0')].map(Number);

    let borrow = 0;
    for (let c = a.length - 1; c >= 0; c--) {
      const want = Number(a[c]) - borrow - bot[c];
      const lent = want < 0;
      assert.equal(p.exp['r' + c], String(want + (lent ? 10 : 0)), p.text);
      borrow = +lent;
    }
  }
});

test('worksheet items with their facit answers (Alfa AB 22, 24, 27, 29, 31, 32)', () => {
  const facit: [Problem, number][] = [
    [make('add', 777, 315), 1092],
    [make('add', 362, 948), 1310],
    [make('add', 63, 19), 82],
    [make('sub', 62, 19), 43],
    [make('sub', 534, 279), 255],
    [make('sub', 753, 555), 198],
    [make('sub', 402, 178), 224],
    [make('mul', 602, 9), 5418],
    [make('mul', 410, 8), 3280],
    [make('mul', 23, 4), 92],
    [make('div', 408, 4), 102],
    [make('div', 6575, 5), 1315],
    [make('div', 36, 2), 18],
    [make('longdiv', 616, 4), 154],
  ];

  for (const [p, ans] of facit) {
    assert.equal(p.ans, ans);
    sound(p, 'facit ' + p.text);
  }
});
