// The multiplication table, one fact at a time. A missed fact is shown worked out from an easier one.
import type { Fact } from './types.ts';

interface Way {
  say: string;
  split?: number;
  hollow?: number;
}

// Which factor to work from, the easiest way first.
const PRIORITY = [1, 10, 2, 5, 9, 4, 3, 6, 8, 7];

// For f · n: Thot's words, and how the grid of f rows of n is shown. The first `split` rows are the part
// already known; `hollow` rows are counted and then taken away again.
const WAYS: Record<number, (n: number) => Way> = {
  1: n => ({ say: `Ett gånger ${n} är ${n}. Talet ändras inte.` }),
  10: n => ({ say: `Tio gånger ${n}: sätt en nolla efter talet. ${10 * n}.` }),
  2: n => ({ say: `Dubbelt: ${n} + ${n} = ${2 * n}.`, split: 1 }),
  5: n => ({ say: `Hälften av tio gånger: 10 · ${n} = ${10 * n}, och hälften är ${5 * n}.`, hollow: 5 }),
  9: n => ({
    say: `Tio gånger, minus en: 10 · ${n} = ${10 * n}, och ${10 * n} − ${n} = ${9 * n}.`,
    hollow: 1,
  }),
  4: n => ({ say: `Dubbelt, och dubbelt igen: ${2 * n}, sedan ${4 * n}.`, split: 2 }),
  3: n => ({ say: `Dubbelt, och en till: ${2 * n} + ${n} = ${3 * n}.`, split: 2 }),
  6: n => ({
    say: `Fem gånger, och en till: 5 · ${n} = ${5 * n}, och ${5 * n} + ${n} = ${6 * n}.`,
    split: 5,
  }),
  8: n => ({ say: `Dubbelt tre gånger: ${2 * n}, ${4 * n}, ${8 * n}.`, split: 4 }),
  7: n => ({ say: `Fem gånger och två gånger: ${5 * n} + ${2 * n} = ${7 * n}.`, split: 5 }),
};

// a sum is never broken over two lines
const whole = (s: string): string => s.replace(/ (?=[·=+−])|(?<=[·=+−]) /g, ' ');

export const keyOf = (a: number, b: number): string => `${Math.min(a, b)}x${Math.max(a, b)}`;

// The fact of a key such as '6x7', asked with its factors in either order.
export function fact(key: string, flip?: boolean): Fact {
  const [lo, hi] = key.split('x').map(Number);
  const [a, b] = flip ? [hi, lo] : [lo, hi];

  // every factor of the table is in PRIORITY
  const easy = PRIORITY.find(f => f == lo || f == hi)!;
  const other = easy == lo ? hi : lo;
  const { say, split = 0, hollow = 0 } = WAYS[easy](other);

  return {
    key,
    a,
    b,
    v: a * b,
    text: `${a} · ${b}`,
    say: whole(say),
    pic: { kind: 'grid', rows: easy, cols: other, split, hollow },
  };
}
