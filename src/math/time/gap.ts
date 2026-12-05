import { rnd, any, quiz } from '../core.ts';
import { hm, mm } from './words.ts';
import type { Method, Problem } from '../types.ts';

const STORIES: ((from: string, to: string) => string)[] = [
  (from, to) => `Arbetet i stenbrottet börjar ${from} och slutar ${to}. Hur länge pågår det?`,
  (from, to) => `Båten lägger ut ${from} och är framme ${to}. Hur lång tid tar färden?`,
  (from, to) => `Skrivaren börjar rista ${from} och är klar ${to}. Hur lång tid tar det?`,
];

// Räkna med tid: leap to the next whole hour first, then the rest. An hour has 60 minutes,
// so time is never counted as tens.
export function mkGap(h1: number, m1: number, h2: number, m2: number, bare?: boolean): Problem {
  const nextHour = h1 + 1;
  const toHour = 60 - m1;
  const after = h2 * 60 + m2 - nextHour * 60;
  const afterH = Math.floor(after / 60);
  const afterM = after % 60;
  const totalH = Math.floor((toHour + after) / 60);
  const totalM = (toHour + after) % 60;

  const t1 = hm(h1, m1);
  const t2 = hm(h2, m2);
  const mid = hm(nextHour, 0);
  const secondHop = `${afterH} h ${afterM} min`;
  // the minutes that come out when the times are subtracted as ordinary numbers
  const asTens = (100 + m2 - m1) % 100;

  const minutesOver = toHour + afterM;
  const sum =
    `${toHour} min + ${secondHop} = ${totalH} h ${totalM} min.` +
    (minutesOver >= 60
      ? ` ${toHour} + ${afterM} = ${minutesOver} minuter, och det är 1 h ${minutesOver - 60} min.`
      : '');

  return quiz({
    text: `${t1} till ${t2}`,
    story: any(STORIES)(t1, t2),
    ans: totalH,
    result: `Från ${t1} till ${t2} är det ${totalH} h ${totalM} min`,
    pic: { kind: 'hops', marks: [t1, mid, t2], hops: [`${toHour} min`, secondHop] },
    fields: [
      !bare && {
        before: `Till ${mid}:`,
        after: 'min',
        v: toHour,
        say: `Jag hoppar först till nästa hela timme. Från ${t1} till ${mid} är det ${toHour} minuter.`,
        ask: `Hoppa till nästa hela timme. Hur många minuter är det från ${t1} till ${mid}?`,
        hint: `${m1} + ${toHour} = 60.`,
        wrong: { [100 - m1]: `En timme har 60 minuter, inte 100. ${m1} + ${toHour} = 60.` },
      },
      !bare && {
        before: `Till ${t2}:`,
        after: 'h',
        v: afterH,
        say: `Sedan från ${mid} till ${t2}: ${secondHop}.`,
        ask: `Hur många hela timmar är det från ${mid} till ${t2}?`,
        hint: `Från ${mid} till ${t2} är det ${secondHop}.`,
      },
      !bare && {
        same: true,
        after: 'min',
        v: afterM,
        say: `Och ${afterM} minuter.`,
        ask: 'Och hur många minuter till?',
        hint: `Från ${mid} till ${t2} är det ${secondHop}.`,
      },
      {
        before: bare ? 'Tiden är' : 'Tillsammans:',
        after: 'h',
        v: totalH,
        say: `Hoppen tillsammans: ${sum}`,
        ask: bare
          ? `Hoppa först till ${mid}, och sedan till ${t2}. Lägg ihop hoppen.`
          : `Lägg ihop hoppen: ${toHour} min och ${secondHop}.`,
        hint: sum,
      },
      {
        same: true,
        after: 'min',
        v: totalM,
        say: `Och ${totalM} minuter.`,
        ask: 'Och minuterna?',
        hint: sum,
        wrong:
          m2 < m1
            ? {
                [asTens]:
                  'Du räknade som med vanliga tal. ' +
                  `En timme har 60 minuter, inte 100: hoppa till ${mid} först.`,
              }
            : {},
      },
    ],
  });
}

// When it ends: whole hours first, then the minutes over the hour.
export function mkEnd(h1: number, m1: number, dh: number, dm: number): Problem {
  const end = h1 * 60 + m1 + dh * 60 + dm;
  const h2 = Math.floor(end / 60);
  const m2 = end % 60;
  const t1 = hm(h1, m1);
  const minutes = m1 + dm;

  const pastTheHour =
    minutes == 60
      ? ', precis fram till nästa hela timme. '
      : minutes > 60
        ? `: ${60 - m1} till ${hm(h2, 0)} och ${m2} efter. `
        : '. ';
  const how =
    `${t1} och ${dh} h är ${hm(h1 + dh, m1)}. Sedan ${dm} minuter till` +
    pastTheHour +
    `Det blir ${hm(h2, m2)}.`;

  return quiz({
    text: `${t1} och ${dh} h ${dm} min`,
    story: `Karavanen ger sig av ${t1}. Vägen tar ${dh} h ${dm} min. När är den framme?`,
    ans: h2,
    result: `Karavanen är framme ${hm(h2, m2)}`,
    fields: [
      {
        before: 'Klockan',
        v: h2,
        say: how,
        ask: 'Ta de hela timmarna först och minuterna sedan.',
        hint: how,
      },
      {
        before: '.',
        same: true,
        v: m2,
        wide: 2,
        say: `Minuterna är ${mm(m2)}.`,
        hint: how,
        wrong: {
          [minutes]:
            'En timme har bara 60 minuter. ' + `${minutes} minuter är 1 timme och ${minutes - 60} minuter.`,
        },
      },
    ],
  });
}

const gap = (bare?: boolean) => (): Problem => {
  const h1 = rnd(6, 10);
  const m1 = any([10, 15, 20, 25, 35, 40, 45, 50]);
  const h2 = h1 + rnd(2, 4);
  return mkGap(h1, m1, h2, any([5, 10, 15, 20, 30, 40, 45, 55]), bare);
};

export const timediff: Method = {
  id: 'timediff',
  make: mkGap,
  levels: [
    gap(),
    gap(true),
    () => mkEnd(rnd(6, 9), any([20, 30, 40, 45, 50]), rnd(1, 3), any([20, 30, 40, 45])),
  ],
};
