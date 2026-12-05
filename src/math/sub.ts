import { PLACE, cap, rnd, digs, pad, pick, fixed, input, line, problem, typed } from './core.ts';
import { answerOrder, answerRow, columns, placeOf } from './columns.ts';
import type { Cell, Method, Picture, Problem, Step } from './types.ts';

const TOOK_SMALLEST =
  'Du tog det minsta från det största i varje kolumn. ' +
  'Det översta talet är det du har: räcker det inte måste du växla.';
const LENDER_UNCHANGED =
  'Du växlade, men siffran du växlade från blev inte ett mindre. Skriv den nya siffran i den lilla rutan.';

interface Worked {
  cells: Cell[];
  say: string;
  pic?: Picture;
  passedZero?: boolean;
}

// The column has too little: the nearest digit to the left that is not zero lends one, and every zero passed
// on the way becomes 9. Changes `cur`, the top number as it stands; null when there is nothing to lend.
function exchange(cur: number[], col: number, take: number): Worked | null {
  const width = cur.length;
  const place = width - 1 - col;
  const have = cur[col];
  const left = have + 10 - take;

  let from = col - 1;
  while (from >= 0 && cur[from] === 0) from--;
  if (from < 0) return null;

  const lender = cur[from];
  const lent = PLACE[width - 1 - from];
  const exchanged = `${have} − ${take} går inte. Växla ett ${lent}: ${lender} blir ${lender - 1}.`;
  const passedZero = from < col - 1;

  const cells: Cell[] = [
    {
      id: 'b' + from,
      v: lender - 1,
      col: from,
      ask: `${cap(PLACE[place])}: ${exchanged} Skriv ${lender - 1} i den lilla rutan över ${lender}:an.`,
      hint: `Skriv ${lender - 1} över ${lender}:an.`,
    },
  ];
  cur[from]--;

  for (let zero = from + 1; zero < col; zero++) {
    const empty = PLACE[width - 1 - zero];
    const above = PLACE[width - zero];

    cur[zero] = 9;
    cells.push({
      id: 'b' + zero,
      v: 9,
      col: zero,
      ask:
        `Det fanns inga ${empty}. Ett ${above} blev 10 ${empty}, och ett av dem växlas vidare. ` +
        'Kvar blir 9. Skriv 9 över nollan.',
      hint: 'Skriv 9 över nollan.',
    });
  }

  cells.push({
    id: 'r' + col,
    v: left,
    col,
    ask: `Nu har du 10 + ${have} = ${have + 10} ${PLACE[place]}. Räkna ${have + 10} − ${take}.`,
    hint: `${have + 10} − ${take} = ${left}.`,
  });

  const say =
    `${exchanged} ` + (passedZero ? 'Nollan blir 9. ' : '') + `Nu är det ${have + 10} − ${take} = ${left}.`;

  return {
    cells,
    say,
    pic: !place && !passedZero ? { kind: 'swap', dir: 'down', ones: have } : undefined,
    passedZero,
  };
}

// The column has enough. `changed` when an exchange has left another digit there than the one printed;
// `take` is null where the lower number has no digit.
function takeAway(have: number, take: number | null, col: number, name: string, changed: boolean): Worked {
  const taken = take ?? 0;
  const ask =
    take == null
      ? `${name}: det finns inget att ta bort. Skriv ${have} under strecket.`
      : changed
        ? `${name}: här står nu ${have}. Räkna ${have} − ${taken}.`
        : `${name}: räkna ${have} − ${taken}.`;

  return {
    cells: [{ id: 'r' + col, v: have - taken, col, ask, hint: `${have} − ${taken} = ${have - taken}.` }],
    say: (changed ? `här står nu ${have}. ` : '') + `${have} − ${taken} = ${have - taken}.`,
  };
}

// Subtraktion med uppställning. Växling is written in the small boxes over the top number:
// the digit that lends becomes one less, and a zero that is passed through becomes 9.
export function mkSub(a: number, b: number): (Problem & { nc: number; zero: boolean }) | null {
  if (b >= a) return null;
  const top = digs(a);
  const width = top.length;
  if (digs(a - b).length != width) return null;

  const bottom = pad(b, width);
  const cur = top.slice();
  const steps: Step[] = [];
  // the answer when the smaller digit is taken from the larger, and when the lender is left as it was
  const small: Record<string, number> = {};
  const unpaid: Record<string, number> = {};
  let nc = 0;
  let zero = false;

  for (let place = 0; place < width; place++) {
    const col = width - 1 - place;
    const name = cap(PLACE[place]);
    const take = bottom[col] ?? 0;
    const have = cur[col];
    const lend = have < take;

    small['r' + col] = Math.abs(top[col] - take);
    unpaid['r' + col] = top[col] < take ? top[col] + 10 - take : top[col] - take;

    const worked = lend
      ? exchange(cur, col, take)
      : takeAway(have, bottom[col], col, name, have !== top[col]);
    if (!worked) return null;
    if (lend) nc++;
    if (worked.passedZero) zero = true;

    steps.push({
      say: `${name}: ` + worked.say,
      col,
      cells: worked.cells,
      pic: worked.pic,
      count: { place, have, take, lend },
    });
  }

  const cols = columns(width);
  const rows = [
    { sm: true, cells: [null, ...cols.map(c => (c < width - 1 ? input('b' + c, c) : null))] },
    { cells: [null, ...top.map((d, c) => fixed(d, c))] },
    { cells: [fixed('−'), ...bottom.map((d, c) => fixed(d, c))] },
    line,
    answerRow(cols),
  ];

  const p = problem<{ nc: number; zero: boolean }>({
    text: `${a} − ${b}`,
    ans: a - b,
    nc,
    zero,
    steps,
    order: answerOrder(cols),
    layout: { kind: 'grid', cols: width + 1, rows },
    near: placeOf(width),
  });
  p.diagnose = vals =>
    typed(p, vals, small) ? TOOK_SMALLEST : typed(p, vals, unpaid) ? LENDER_UNCHANGED : null;
  return p;
}

export const sub: Method = {
  id: 'sub',
  make: mkSub,
  levels: [
    () =>
      pick(
        () => mkSub(rnd(31, 98), rnd(12, 69)),
        p => p.nc == 1,
      ),
    () =>
      pick(
        () => mkSub(rnd(211, 989), rnd(24, 689)),
        p => p.nc == 1 && !p.zero,
      ),
    () =>
      pick(
        () => mkSub(rnd(301, 989), rnd(123, 889)),
        p => p.nc == 2 || p.zero,
      ),
  ],
};
