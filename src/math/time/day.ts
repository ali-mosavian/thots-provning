import { cap, rnd, any, quiz } from '../core.ts';
import { hm, mm, said } from './words.ts';
import type { Field, HopsPicture, Method, Problem } from '../types.ts';

const DAY_COUNTS_ON = 'Dygnet har 24 timmar. Efter klockan 12 på dagen räknar den digitala klockan vidare';

const part = (h: number): string => (h < 18 ? 'eftermiddagen' : 'kvällen');

const halfDays = (h: number): HopsPicture => ({
  kind: 'hops',
  marks: ['0.00', '12.00', hm(h, 0)],
  hops: ['12 timmar', `${h - 12} timmar`],
});

const minutes = (m: number): Field => ({
  before: '.',
  same: true,
  v: m,
  wide: 2,
  say: `Minuterna är desamma: ${mm(m)}.`,
  hint: `Minuterna ändras inte: ${mm(m)}.`,
});

// What the digital clock shows, told as a time after noon.
function fromDigital(h: number, m: number, bare?: boolean): Problem {
  const e = h - 12;

  return quiz({
    text: hm(h, m),
    story: `En digital klocka visar ${hm(h, m)}. Hur mycket är klockan på ${part(h)}?`,
    ans: e,
    result: `${hm(h, m)} är ${hm(e, m)} på ${part(h)}`,
    pic: halfDays(h),
    fields: [
      {
        before: bare ? 'Klockan är' : `${h} − 12 =`,
        v: e,
        say: `${DAY_COUNTS_ON}. Jag tar bort de tolv första timmarna: ${h} − 12 = ${e}.`,
        ask: 'Ta bort de tolv timmarna före middag.',
        hint: `${h} − 12 = ${e}.`,
        wrong: { [h - 10]: `${h} − 10 är ${h - 10}, men ett halvt dygn är 12 timmar: ${h} − 12 = ${e}.` },
      },
      minutes(m),
    ],
  });
}

// A time after noon, written or `spoken`, told as the digital clock shows it.
function toDigital(h: number, m: number, bare?: boolean, spoken?: boolean): Problem {
  const e = h - 12;
  const now = spoken ? said(e, m) : hm(e, m);

  return quiz({
    text: `${cap(now)} på ${part(h)}`,
    story: `Klockan är ${now} på ${part(h)}. Vad visar en digital klocka?`,
    ans: h,
    result: `${cap(now)} på ${part(h)} är ${hm(h, m)}`,
    pic: halfDays(h),
    fields: [
      {
        before: bare ? 'Den visar' : `${e} + 12 =`,
        v: h,
        say: `${DAY_COUNTS_ON}: 13, 14, 15. Jag lägger till de tolv timmarna före middag: ${e} + 12 = ${h}.`,
        ask: 'Lägg till de tolv timmarna före middag.',
        hint: `${e} + 12 = ${h}.`,
      },
      minutes(m),
    ],
  });
}

// The 24-hour day: after noon the count goes on, so twelve is added, or taken away to get back (`back`).
export function mkDay(h: number, m: number, back?: boolean, bare?: boolean, spoken?: boolean): Problem {
  return back ? fromDigital(h, m, bare) : toDigital(h, m, bare, spoken);
}

export const day24: Method = {
  id: 'day24',
  make: mkDay,
  levels: [
    () => mkDay(rnd(13, 21), any([0, 0, 30])),
    () => mkDay(rnd(13, 21), any([0, 15, 30, 45]), rnd(0, 1) == 1, true),
    () => mkDay(rnd(13, 22), any([10, 15, 20, 30, 45, 50]), false, true, true),
  ],
};
