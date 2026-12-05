import { cap, rnd, any, quiz } from '../core.ts';
import { HOURS, hm, mm, namesNextHour, next, said } from './words.ts';
import type { Method, Problem } from '../types.ts';

// Kan du klockan: the short hand gives the hour it has passed, the long one five minutes for every number.
export function mkClock(h: number, m: number): Problem {
  // the number on the face that the long hand points at
  const at = m / 5 || 12;
  const coming = next(h);

  return quiz({
    text: 'Soluret',
    story: 'Vad är klockan? Skriv tiden med siffror.',
    lines: [{ pic: { kind: 'clock', h, m } }],
    ans: h,
    result: `Klockan är ${hm(h, m)}, ${said(h, m)}`,
    fields: [
      {
        before: 'Klockan är',
        v: h,
        say:
          'Den korta visaren visar timmen. ' +
          `Den ${m ? `har passerat ${h} men inte nått ${coming}` : `pekar rakt på ${h}`}. Timmen är ${h}.`,
        ask: 'Titta på den korta visaren. Vilken timme har den senast passerat?',
        hint: `Den korta visaren ${m ? `står mellan ${h} och ${coming}` : `pekar på ${h}`}. Timmen är ${h}.`,
        wrong:
          m >= 30
            ? {
                [coming]:
                  `Den korta visaren är på väg mot ${coming} men har inte kommit fram. ` +
                  `Timmen är fortfarande ${h}.`,
              }
            : {},
      },
      {
        before: '.',
        same: true,
        v: m,
        wide: 2,
        say: m
          ? 'Den långa visaren visar minuterna. ' +
            `Den pekar på ${at}, och varje siffra är fem minuter: ${at} · 5 = ${m}. Klockan är ${hm(h, m)}.`
          : `Den långa visaren pekar rakt upp. Då är det noll minuter: klockan är ${hm(h, 0)}.`,
        ask: 'Nu den långa visaren. Varje siffra på urtavlan är fem minuter.',
        hint: m ? `Den pekar på ${at}: ${at} · 5 = ${m} minuter.` : 'Rakt upp är 00 minuter.',
        wrong: { [at]: `Visaren pekar på ${at}, men varje siffra är fem minuter: ${at} · 5 = ${m}.` },
      },
    ],
  });
}

// From words to digits: "halv fyra" is half way to four.
export function mkSaid(h: number, m: number): Problem {
  const name = cap(said(h, m));
  const coming = next(h);
  const comingName = HOURS[coming % 12];
  const onItsWay = namesNextHour(m);

  return quiz({
    text: name,
    story: `Skriv tiden med siffror: ${said(h, m)}.`,
    ans: h,
    result: `${name} är ${hm(h, m)}`,
    fields: [
      {
        before: 'Klockan är',
        v: h,
        say: onItsWay
          ? `${name} betyder att klockan är på väg mot ${comingName}. Timmen är fortfarande ${h}.`
          : `Timmen är ${h}.`,
        hint: onItsWay
          ? `Klockan är på väg mot ${coming} men inte framme. Timmen är ${h}.`
          : `Timmen är ${h}.`,
        wrong: onItsWay
          ? {
              [coming]:
                `${name} är på väg mot ${comingName}, men dit är det ${60 - m} minuter kvar. ` +
                `Timmen är fortfarande ${h}.`,
            }
          : {},
      },
      {
        before: '.',
        same: true,
        v: m,
        wide: 2,
        say: `Minuterna är ${m}. Tiden skrivs ${hm(h, m)}.`,
        hint:
          m > 30
            ? `Det är ${60 - m} minuter kvar till ${coming}: 60 − ${60 - m} = ${m}.`
            : `Minuterna är ${mm(m)}.`,
      },
    ],
  });
}

export const clock: Method = {
  id: 'clock',
  make: mkClock,
  levels: [
    () => mkClock(rnd(1, 12), any([0, 30, 15, 45])),
    () => mkSaid(rnd(1, 11), any([30, 30, 45, 15])),
    () =>
      rnd(0, 1)
        ? mkClock(rnd(1, 12), any([5, 10, 20, 25, 35, 40, 50, 55]))
        : mkSaid(rnd(1, 11), any([25, 35, 40, 50, 55, 20])),
  ],
};
