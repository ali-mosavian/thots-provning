import { cap, rnd, any, pick, input, problem, quiz } from '../core.ts';
import type { Method, Problem } from '../types.ts';

// Andel: a share is so many of the equal parts of a whole. The loaf has n parts, k of them coloured;
// `rest` asks for the ones that are not.
export function mkShare(n: number, k: number, rest?: boolean): Problem {
  const want = rest ? n - k : k;
  const kind = rest ? 'ofärgade' : 'färgade';

  const p = problem({
    text: 'Brödets delar',
    ans: want,
    result: `Andelen är ${want} av ${n}`,
    layout: {
      kind: 'inline',
      own: true,
      story: `Brödet är skuret i lika stora delar. Hur stor andel är ${rest ? 'inte ' : ''}färgad?`,
      parts: [
        { pic: { kind: 'bread', n, k } },
        '\n',
        'Andelen är',
        { frac: [[input('t', 0)], [input('n', 1)]] },
      ],
    },
    steps: [
      {
        col: 1,
        say:
          `Jag räknar alla delarna först. Brödet har ${n} lika stora delar. ` +
          'Det talet står under strecket och kallas nämnare.',
        cells: [
          {
            id: 'n',
            v: n,
            col: 1,
            ask: 'Hur många lika stora delar är brödet skuret i? Skriv talet under strecket.',
            hint: `Brödet har ${n} delar. Skriv ${n} under strecket.`,
          },
        ],
      },
      {
        col: 0,
        say:
          `${want} av delarna är ${kind}. Det talet står över strecket och kallas täljare. ` +
          `Andelen är ${want} av ${n}.`,
        cells: [
          {
            id: 't',
            v: want,
            col: 0,
            ask: `Hur många av delarna är ${kind}? Skriv talet över strecket.`,
            hint: `${want} delar är ${kind}. Skriv ${want} över strecket.`,
          },
        ],
      },
    ],
  });

  p.diagnose = vals => {
    const over = Number(vals.t);
    const under = Number(vals.n);

    if (under == n - want && over == want)
      return `Under strecket står alla delarna, inte bara de andra: ${n}.`;
    if (rest && over == k) return 'Frågan gäller delarna som inte är färgade.';
    return null;
  };
  return p;
}

const NTH: Record<number, string> = {
  2: 'hälften',
  3: 'en tredjedel',
  4: 'en fjärdedel',
  5: 'en femtedel',
  6: 'en sjättedel',
  8: 'en åttondel',
  10: 'en tiondel',
};

// A share of a number of things: split in equal parts and take one.
export function mkPart(n: number, each: number): Problem {
  const all = n * each;
  const nth = cap(NTH[n]);
  const how = `${nth} betyder att dela i ${n} lika delar och ta en av dem: ${all} / ${n} = ${each}.`;

  return quiz({
    text: `${nth} av ${all}`,
    story: `I förrådet ligger ${all} bröd. Skrivaren får ${NTH[n]} av dem. Hur många bröd får skrivaren?`,
    ans: each,
    result: `${nth} av ${all} är ${each}`,
    fields: [
      {
        before: `${all} / ${n} =`,
        v: each,
        say: how,
        ask: `${nth}: i hur många lika delar ska ${all} delas?`,
        hint: how,
      },
    ],
  });
}

export const share: Method = {
  id: 'share',
  make: mkShare,
  levels: [
    () => {
      const n = rnd(3, 8);
      return mkShare(n, rnd(1, n - 1));
    },
    () => {
      const n = rnd(4, 9);
      // never half, where coloured and not are the same number
      const k = pick(
        () => rnd(1, n - 1),
        k => 2 * k != n,
      );
      return mkShare(n, k, true);
    },
    () => mkPart(any([2, 3, 4, 5, 6, 8, 10]), rnd(2, 9)),
  ],
};
