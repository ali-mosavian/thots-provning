import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { make } from '../../src/math/index.ts';
import type { Problem, Vals } from '../../src/math/types.ts';

// Box ids count columns from the left: in 47 + 38, r0 is the tens and r1 the ones.
describe('written methods', () => {
  const said = (p: Problem, vals: Vals, word: RegExp) =>
    assert.match(p.diagnose?.(vals) ?? '', word, `${p.text}: ${JSON.stringify(vals)} should mention ${word}`);

  // plan sketch, principle 5
  test('a known mistake gets its own explanation instead of a bare "wrong"', () => {
    said(make('add', 47, 38), { r1: '5', r0: '7' }, /minnessiffran/);
    said(make('sub', 83, 47), { r1: '4', r0: '4' }, /minsta/);
    said(make('sub', 83, 47), { r0: '4', r1: '6' }, /ett mindre/);
    said(make('mul', 26, 4), { r0: '1', r1: '6', r2: '4' }, /före multiplikationen/);
    said(make('mul', 26, 4), { r2: '4', r1: '8', r0: '0' }, /glömde minnessiffran/);
    said(make('div', 408, 4), { q0: '1', q1: '2', q2: '0' }, /Nollan/);
    said(make('rest', 23, 5), { q: '3', r: '8' }, /större än nämnaren/);
    said(make('eq', 'add', 125, 300), { x0: '4', x1: '2', x2: '5' }, /motsatt/);
  });

  test('an unknown mistake is not given a made-up cause', () => {
    assert.equal(
      make('add', 47, 38).diagnose?.({ r1: '9', r0: '9' }),
      null,
      'an unknown mistake must not be given a made-up cause',
    );
  });
});

describe('the floors above and below the second', () => {
  // every box right but those of field `id`, where `typed` stands
  function miss(p: Problem, id: string, typed: string): string | null | undefined {
    const right = p.order.map((k): [string, string] => [k, p.exp[k]]);
    const wrong = [...typed].map((d, k): [string, string] => [`${id}.${k}`, d]);

    return p.diagnose?.(Object.fromEntries([...right, ...wrong]));
  }

  test('the mistakes Thot is meant to recognise are recognised', () => {
    assert.match(miss(make('headsub', 52, 38), 'f2', '26') ?? '', /minsta siffran/);
    assert.match(miss(make('headadd', 38, 47), 'f2', '75') ?? '', /tiotal till/);
    assert.match(miss(make('timediff', 9, 40, 11, 15, true), 'f1', '75') ?? '', /60 minuter/);
    assert.match(miss(make('round', 347, 10, true), 'f0', '340') ?? '', /uppåt/);
    assert.match(miss(make('perimeter', 8, 5, true), 'f0', '13') ?? '', /två sidor/);
    assert.match(miss(make('area', 6, 4, false, true), 'f0', '20') ?? '', /omkretsen/);
  });

  test('a wrong answer of another length cannot be typed, so nothing is claimed', () => {
    assert.match(
      miss(make('divfact', 4, 6), 'f1', '20'.slice(0, 1)) ?? 'ingen',
      /ingen/,
      'a wrong answer of another length cannot be typed, so nothing is claimed',
    );
  });

  test('an ordinary slip is not called a known mistake', () => {
    assert.equal(
      miss(make('headadd', 38, 47), 'f2', '86'),
      null,
      'an ordinary slip is not called a known mistake',
    );
  });
});
