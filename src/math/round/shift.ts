import { rnd, any, pick, quiz, sp } from '../core.ts';
import { noll, places, zerosOf } from './words.ts';
import type { Method, Problem } from '../types.ts';

// Multiplikation och division med 10, 100 och 1 000: the digits move, they do not change.
export function mkShift(a: number, k: number, op: '·' | '/' = '·', bare?: boolean): Problem {
  const times = op == '·';
  const z = zerosOf(k);
  const r = times ? a * k : a / k;
  const way = times ? 'vänster' : 'höger';
  const moved = times
    ? `De tomma platserna fylls med nollor: ${sp(r)}.`
    : `Nollorna som hamnar efter entalen faller bort: ${sp(r)}.`;
  const change = times ? 'Gånger' : 'Delat med';
  const worth = `${change} ${sp(k)} gör varje siffra ${sp(k)} gånger ${times ? 'mer' : 'mindre'} värd.`;

  return quiz({
    text: `${sp(a)} ${op} ${sp(k)}`,
    lines: [`${sp(a)} ${op} ${sp(k)}`],
    ans: r,
    pic: { kind: 'places', n: a, to: r },
    fields: [
      !bare && {
        before: 'Siffrorna flyttar',
        after: places(z),
        v: z,
        say: `${worth} Siffrorna flyttar ${z} ${places(z)} åt ${way}.`,
        ask: `${sp(k)} har ${noll(z)}. Hur många platser flyttar siffrorna?`,
        hint: `${sp(k)} har ${noll(z)}. Siffrorna flyttar ${z} ${places(z)}.`,
      },
      {
        before: '=',
        same: bare,
        v: r,
        say: moved,
        ask: `Flytta varje siffra ${z} ${places(z)} åt ${way}.`,
        hint: `Siffrorna flyttar ${z} ${places(z)} åt ${way}. ${moved}`,
      },
    ],
  });
}

// The factor that is missing: count how far the digits have moved.
export function mkShiftBy(a: number, k: number): Problem {
  const z = zerosOf(k);

  return quiz({
    text: `${sp(a)} · ? = ${sp(a * k)}`,
    ans: k,
    result: `${sp(a)} · ${sp(k)} = ${sp(a * k)}`,
    fields: [
      {
        before: `${sp(a)} ·`,
        after: `= ${sp(a * k)}`,
        v: k,
        say: `Siffrorna har flyttat ${z} ${places(z)} åt vänster. Då är talet multiplicerat med ${sp(k)}.`,
        ask: 'Hur många platser har siffrorna flyttat?',
        hint: `Siffrorna har flyttat ${z} ${places(z)}. Det är gånger ${sp(k)}.`,
      },
    ],
  });
}

// A number that does not end in zero, so that every zero in the answer comes from the shift.
const plain = (lo: number, hi: number): number =>
  pick(
    () => rnd(lo, hi),
    n => n % 10 != 0,
  );

export const shift: Method = {
  id: 'shift',
  make: mkShift,
  levels: [
    () => mkShift(plain(12, 98), any([10, 100])),
    () => {
      const k = any([10, 100, 1000]);
      const a = plain(3, 480);
      return rnd(0, 1) ? mkShift(a, k, '·', true) : mkShift(a * k, k, '/', true);
    },
    () =>
      rnd(0, 1)
        ? mkShiftBy(plain(12, 98), any([10, 100, 1000]))
        : mkShift(plain(12, 98) * 1000, any([10, 100]), '/', true),
  ],
};
