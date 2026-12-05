import { rnd, any, quiz } from '../core.ts';
import { fact, keyOf } from '../table.ts';
import type { Method, Problem } from '../types.ts';

// Tabellen: a hard fact is worked out from an easier one, and the factors may change places.
export function mkTimes(a: number, b: number, bare?: boolean): Problem {
  const known = fact(keyOf(a, b));
  const v = a * b;
  const turn = !bare && a != b;

  return quiz({
    text: `${a} · ${b}`,
    lines: turn ? [] : [`${a} · ${b}`],
    ans: v,
    pic: known.pic,
    fields: [
      turn && {
        before: `${b} · ${a} =`,
        v,
        say: known.say,
        pic: known.pic,
        ask: `Börja med ${b} · ${a}.`,
        hint: known.say,
      },
      {
        before: turn ? `${a} · ${b} =` : '=',
        same: !turn,
        v,
        say: turn ? `Faktorerna får byta plats: ${a} · ${b} är också ${v}.` : known.say,
        ask: turn ? `Faktorerna får byta plats. Vad är då ${a} · ${b}?` : `Vad är ${a} · ${b}?`,
        hint: known.say,
      },
    ],
  });
}

export const times: Method = {
  id: 'times',
  make: mkTimes,
  levels: [
    () => mkTimes(rnd(6, 9), any([2, 3, 4, 5])),
    () => mkTimes(rnd(6, 9), any([3, 4, 6]), true),
    () => {
      const a = rnd(6, 9);
      const b = rnd(6, 9);
      return rnd(0, 1) ? mkTimes(a, b, true) : mkTimes(b, a, true);
    },
  ],
};

// Division är multiplikation baklänges.
export function mkDivFact(n: number, q: number, bare?: boolean): Problem {
  const a = n * q;

  return quiz({
    text: `${a} / ${n}`,
    lines: [`${a} / ${n}`],
    ans: q,
    pic: q ? { kind: 'grid', rows: n, cols: q } : null,
    fields: [
      !bare && {
        before: `${n} ·`,
        after: `= ${a}`,
        v: q,
        say: `Division är multiplikation baklänges. Jag frågar: ${n} gånger vad är ${a}? ${n} · ${q} = ${a}.`,
        ask: `Tänk baklänges: ${n} gånger vad är ${a}?`,
        hint: `${n} · ${q} = ${a}.`,
      },
      {
        before: bare ? '=' : `${a} / ${n} =`,
        same: bare,
        v: q,
        say: `Då är ${a} / ${n} = ${q}.`,
        ask: bare ? `Tänk baklänges: ${n} gånger vad är ${a}?` : `Då vet du också vad ${a} / ${n} är.`,
        hint: `${n} · ${q} = ${a}, så ${a} / ${n} = ${q}.`,
        wrong: { [a - n]: `Du räknade ${a} − ${n}. Division frågar hur många gånger ${n} går i ${a}.` },
      },
    ],
  });
}

// The facts that are easy to get wrong: the hard tables, nothing shared, and one as divisor or quotient.
const TRICKY: (() => Problem)[] = [
  () => mkDivFact(rnd(6, 9), rnd(6, 9), true),
  () => mkDivFact(rnd(3, 9), 0, true),
  () => mkDivFact(1, rnd(4, 9), true),
  () => mkDivFact(rnd(4, 9), 1, true),
];

export const divfact: Method = {
  id: 'divfact',
  make: mkDivFact,
  levels: [
    () => mkDivFact(rnd(2, 5), rnd(2, 9)),
    () => mkDivFact(rnd(6, 9), rnd(3, 9), true),
    () => any(TRICKY)(),
  ],
};
