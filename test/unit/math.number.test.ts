// The floors above and below the second: numbers.
// Answers worked out here from what the task shows, not from the method's own arithmetic.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { gen } from '../../src/math/index.ts';
import { words } from '../../src/math/number.ts';
import { calc, matched, picOf, plainNum, typedOf, valueAt } from './helpers.ts';

const RUNS = 300;

test('head arithmetic, the tables, shifts and zeros give what their text says', () => {
  const methods: [id: string, levels: number][] = [
    ['headadd', 3],
    ['headsub', 3],
    ['times', 3],
    ['divfact', 3],
    ['shift', 2],
    ['zeros', 3],
  ];

  for (let i = 0; i < RUNS; i++) {
    for (const [id, levels] of methods) {
      for (let l = 0; l < levels; l++) {
        const p = gen(id, l);
        assert.equal(p.ans, calc(p.text), `${id}/${l} ${p.text}`);
      }
    }
  }
});

test('the answer of an equation, put in for x, gives its right side', () => {
  for (let i = 0; i < RUNS; i++) {
    for (const id of ['eq1', 'eq4']) {
      const e = gen(id, i % 2);
      const [lhs, rhs] = e.text.split(' = ');
      assert.equal(valueAt(lhs, e.ans), +rhs, e.text);
    }
  }
});

test('what a digit is worth is where it stands, counted from the right', () => {
  for (let i = 0; i < RUNS; i++) {
    const p = gen('place', 0);
    const [, d, n] = matched(plainNum(p.text), /Siffran (\d) i (\d+)/);
    assert.equal(p.ans, Number(d) * 10 ** (n.length - 1 - n.indexOf(d)), p.text);
  }
});

test('a number shown in signs is the number typed', () => {
  for (let i = 0; i < RUNS; i++) {
    const p = gen('place', 2);
    assert.equal(typedOf(p), String(picOf(p, 'signs').n), 'the signs and the answer differ');
  }
});

test('the arrow stands a share of the way along the rope', () => {
  for (let i = 0; i < RUNS; i++) {
    for (let l = 0; l < 3; l++) {
      const p = gen('line', l);
      const r = picOf(p, 'rope');
      const to = r.from + r.n * r.step;
      assert.equal(p.ans, r.from + ((to - r.from) * (r.at ?? NaN)) / r.n, `line/${l}`);
    }
  }
});

test('rounding: the nearer neighbour, and up when it is as far to both', () => {
  const sizes: Partial<Record<string, number>> = { tiotal: 10, hundratal: 100, tusental: 1000 };

  for (let i = 0; i < RUNS; i++) {
    for (let l = 0; l < 3; l++) {
      const p = gen('round', l);
      const [, digits, name] = matched(plainNum(p.text), /(\d+) till närmaste (\w+)/);
      const n = Number(digits);
      const to = sizes[name] ?? NaN;
      const lo = n - (n % to);
      assert.equal(p.ans, n - lo < to - (n - lo) ? lo : lo + to, p.text);
    }
  }
});

test('an estimate is the sum or the difference of the rounded numbers', () => {
  for (let i = 0; i < RUNS; i++) {
    for (let l = 0; l < 2; l++) {
      const p = gen('estimate', l);
      const [a, op, b] = plainNum(p.text).split(' ');
      const to = /hundratal/.test(p.layout.story ?? '') ? 100 : 1000;
      const near = (n: number) => Math.floor(n / to + 0.5) * to;
      assert.equal(p.ans, op == '+' ? near(+a) + near(+b) : near(+a) - near(+b), p.text);
    }
  }
});

test('a share is written as the parts coloured over the parts cut', () => {
  for (let i = 0; i < RUNS; i++) {
    const p = gen('share', 0);
    const b = picOf(p, 'bread');
    assert.equal(p.exp.n, String(b.n));
    assert.equal(p.exp.t, String(b.k));
  }
});

test('numbers in words', () => {
  assert.deepEqual([3047, 1100, 2015, 990, 7].map(words), [
    'tretusen fyrtiosju',
    'ettusen etthundra',
    'tvåtusen femton',
    'niohundra nittio',
    'sju',
  ]);
});
