import { rnd, any, pick, quiz, sp } from '../core.ts';
import type { Method, Problem } from '../types.ts';

// What is rounded to: tens, hundreds or thousands.
export const NAME: Record<number, string> = { 10: 'tiotal', 100: 'hundratal', 1000: 'tusental' };

export const round = (n: number, to: number): number => Math.round(n / to) * to;

// Avrundning: the digit after the place decides. Five or more goes up.
export function mkRound(n: number, to: number, bare?: boolean): Problem {
  const lo = Math.floor(n / to) * to;
  const hi = lo + to;
  const knot = to / 10;
  const digit = Math.floor((n % to) / knot);
  const up = digit >= 5;
  const r = up ? hi : lo;
  const name = NAME[to];

  const between = `${sp(n)} ligger mellan ${sp(lo)} och ${sp(hi)}.`;
  const why =
    `Siffran efter ${name}en är ${digit}. ` +
    (up ? `Fem eller mer avrundas uppåt: ${sp(r)}.` : `Mindre än fem avrundas nedåt: ${sp(r)}.`);

  return quiz({
    text: `${sp(n)} till närmaste ${name}`,
    story: `Avrunda ${sp(n)} till närmaste ${name}.`,
    lines: bare ? [] : [{ pic: { kind: 'rope', from: lo, step: knot, n: 10, at: (n - lo) / knot } }],
    ans: r,
    result: `${sp(n)} avrundas till ${sp(r)}`,
    fields: [
      !bare && {
        before: `Siffran efter ${name}en:`,
        v: digit,
        say: `${between} Vilken knut är närmast? Jag tittar på siffran efter ${name}en: ${digit}.`,
        ask: `Vilken siffra står efter ${name}en i ${sp(n)}?`,
        hint: `Siffran efter ${name}en är ${digit}.`,
      },
      {
        before: 'Avrundat:',
        v: r,
        say: why,
        ask: bare
          ? `${between} Titta på siffran efter ${name}en.`
          : `${digit} är ${up ? 'fem eller mer' : 'mindre än fem'}. Åt vilket håll avrundar du?`,
        hint: why,
        wrong: { [up ? lo : hi]: why },
      },
    ],
  });
}

export const roundM: Method = {
  id: 'round',
  make: mkRound,
  levels: [
    () => {
      const n = pick(
        () => rnd(21, 489),
        n => n % 10 != 0,
      );
      return mkRound(n, 10);
    },
    () => {
      const to = any([10, 100]);
      const n = pick(
        () => rnd(to * 11, to * 98),
        n => n % to != 0,
      );
      return mkRound(n, to, true);
    },
    () => {
      const to = any([100, 1000]);
      // half way, the upper half, or anywhere: the hard cases come often
      const n = pick(
        () => rnd(to * 2, to * 9) + any([to / 2, rnd(to * 0.5, to - 1), rnd(1, to - 1)]),
        n => n % (to / 10) != 0,
      );
      return mkRound(n, to, true);
    },
  ],
};
