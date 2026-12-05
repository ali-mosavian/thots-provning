import { cap, rnd, quiz } from '../core.ts';
import { mm } from './words.ts';
import type { Method, Problem } from '../types.ts';

// A unit of time, the smaller unit it is counted in, and how many of those it holds.
interface TimeUnit {
  one: string;
  many: string;
  small: string;
  per: number;
  // its indefinite article
  a: 'en' | 'ett';
}

const UNITS: TimeUnit[] = [
  { one: 'minut', many: 'minuter', small: 'sekunder', per: 60, a: 'en' },
  { one: 'timme', many: 'timmar', small: 'minuter', per: 60, a: 'en' },
  { one: 'dygn', many: 'dygn', small: 'timmar', per: 24, a: 'ett' },
  { one: 'vecka', many: 'veckor', small: 'dygn', per: 7, a: 'en' },
  { one: 'år', many: 'år', small: 'månader', per: 12, a: 'ett' },
];

// Enheter för tid: k of unit `u`, written in the smaller unit.
export function mkUnits(u: number, k: number, bare?: boolean): Problem {
  const { one, many, small, per, a } = UNITS[u];
  const v = k * per;
  const holds = `På ${a} ${one} går det ${per} ${small}.`;

  return quiz({
    text: `${k} ${many}`,
    lines: bare ? [] : [`${k} ${many}`],
    ans: v,
    result: `${k} ${many} är ${v} ${small}`,
    fields: [
      !bare && {
        before: `1 ${one} =`,
        after: small,
        v: per,
        say: holds,
        ask: `Hur många ${small} går det på ${a} ${one}?`,
        hint: holds,
      },
      {
        before: `${k} ${many} =`,
        after: small,
        v,
        say: `Då är ${k} ${many} ${k} gånger så mycket: ${k} · ${per} = ${v} ${small}.`,
        ask: `${holds} Hur många är det på ${k}?`,
        hint: `${k} · ${per} = ${v}.`,
        wrong:
          per == 60 ? { [k * 100]: `På ${a} ${one} går det 60 ${small}, inte 100: ${k} · 60 = ${v}.` } : {},
      },
    ],
  });
}

// The other way: how many whole ones fit, and what is left over. This is division with a remainder.
export function mkWhole(u: number, total: number): Problem {
  const { one, many, small, per, a } = UNITS[u];
  const q = Math.floor(total / per);
  const r = total % per;
  const named = q == 1 ? one : many;
  const how =
    `På ${a} ${one} går det ${per} ${small}. ` +
    `${q} · ${per} = ${q * per}, och ${total} − ${q * per} = ${r} blir över.`;

  return quiz({
    text: `${total} ${small}`,
    ans: q,
    result: `${total} ${small} är ${q} ${named} och ${r} ${small}`,
    fields: [
      {
        before: `${total} ${small} =`,
        after: named,
        v: q,
        say: how,
        ask: `Hur många hela ${many} ryms i ${total} ${small}?`,
        hint: how,
        wrong:
          per == 60
            ? { [Math.floor(total / 100)]: `På ${a} ${one} går det 60 ${small}, inte 100. ${how}` }
            : {},
      },
      {
        before: 'och',
        same: true,
        after: small,
        v: r,
        say: `${r} ${small} blir över.`,
        ask: `Hur många ${small} blir över?`,
        hint: how,
      },
    ],
  });
}

// prettier-ignore
const MONTHS = [
  'januari', 'februari', 'mars', 'april', 'maj', 'juni',
  'juli', 'augusti', 'september', 'oktober', 'november', 'december',
];
const DATE_ORDER = 'Ett datum skrivs från det största till det minsta: år, månad, dag.';

// How a date is written.
export function mkDate(d: number, mo: number, y: number): Problem {
  const month = MONTHS[mo - 1];
  const date = `${d} ${month} ${y}`;

  return quiz({
    text: `Den ${date}`,
    story: `Skriv datumet med siffror: den ${date}.`,
    ans: y,
    result: `Den ${date} skrivs ${y}-${mm(mo)}-${mm(d)}`,
    fields: [
      { v: y, say: `${DATE_ORDER} Året är ${y}.`, hint: `${DATE_ORDER} Året är ${y}.` },
      {
        before: '-',
        same: true,
        v: mo,
        wide: 2,
        say: `${cap(month)} är årets månad nummer ${mo}.`,
        hint: `${cap(month)} är månad nummer ${mo}. Skriv ${mm(mo)}.`,
        wrong: d != mo ? { [d]: `Månaden står före dagen. ${cap(month)} är månad nummer ${mo}.` } : {},
      },
      {
        before: '-',
        same: true,
        v: d,
        wide: 2,
        say: `Sist dagen: ${mm(d)}.`,
        hint: `Dagen är ${d}. Skriv ${mm(d)}.`,
      },
    ],
  });
}

export const timeunits: Method = {
  id: 'timeunits',
  make: mkUnits,
  levels: [
    () => mkUnits(rnd(0, 4), rnd(2, 5)),
    () => {
      const u = rnd(1, 3);
      const per = UNITS[u].per;
      const whole = per * rnd(1, 3);
      // minutes come in fives, as on the clock
      const over = u == 1 ? 5 * rnd(1, 11) : rnd(1, per - 1);
      return mkWhole(u, whole + over);
    },
    () => (rnd(0, 1) ? mkDate(rnd(1, 28), rnd(1, 12), rnd(2019, 2026)) : mkUnits(rnd(0, 4), rnd(3, 9), true)),
  ],
};
