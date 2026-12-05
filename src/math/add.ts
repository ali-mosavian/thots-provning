import { PLACE, cap, rnd, digs, pad, pick, fixed, line, problem, typed } from './core.ts';
import { answerOrder, answerRow, carryRow, columns, frontCell, placeOf } from './columns.ts';
import type { Cell, Method, Picture, Problem, Step } from './types.ts';

const FORGOT_CARRY =
  'Du har räknat varje kolumn för sig och glömt minnessiffran. Den ska läggas till i nästa kolumn.';

interface Column {
  step: Step;
  carry: number;
  // what stands in its boxes when the carry is left out
  forgot: Record<string, number>;
}

function column(place: number, col: number, digits: number[], carried: number, last: boolean): Column {
  const name = cap(PLACE[place]);
  const parts = digits.map(String);
  if (carried) parts.push(`minnessiffran ${carried}`);

  const bare = digits.reduce((a, b) => a + b, 0);
  const total = bare + carried;
  const ones = total % 10;
  const carry = Math.floor(total / 10);
  const expr = parts.join(' + ');
  const alone = parts.length < 2;
  const write = total > 9 ? 'Skriv bara sista siffran.' : 'Skriv summan under strecket.';

  const cells: Cell[] = [
    {
      id: 'r' + col,
      v: ones,
      col,
      ask: alone
        ? `${name}: här finns bara ${parts[0]}. Skriv den under strecket.`
        : `${name}: räkna ${expr}. ${write}`,
      hint: alone ? `Skriv ${total}.` : `${expr} = ${total}. Skriv ${ones}.`,
    },
  ];
  const forgot: Record<string, number> = { ['r' + col]: bare % 10 };
  let say = alone ? `${name}: här finns bara ${parts[0]}. Skriv ${total}.` : `${name}: ${expr} = ${total}. `;
  let pic: Picture | undefined;

  if (total > 9 && last) {
    cells.push(frontCell(total, col));
    say += `Skriv ${ones} och ${carry} längst fram.`;
    forgot['r' + (col - 1)] = Math.floor(bare / 10);
  } else if (total > 9) {
    const here = PLACE[place];
    const next = PLACE[place + 1];

    cells.push({
      id: 'c' + (col - 1),
      v: carry,
      col: col - 1,
      ask:
        `${total} ${here} är ${carry} ${next} och ${ones} ${here}. ` +
        `Skriv ${carry} som minnessiffra över ${next}en.`,
      hint: `Minnessiffran är ${carry}. Den ska stå i den lilla rutan överst.`,
    });
    say += `Skriv ${ones} och ${carry} som minnessiffra över ${next}en.`;
    if (!place) pic = { kind: 'swap', dir: 'up', ones: total };
  } else if (!alone) {
    say += `Skriv ${total}.`;
  }

  return { step: { say, col, cells, pic, count: { place, groups: digits, carried } }, carry, forgot };
}

// Addition med uppställning: any number of terms, ones first, the carry above the next column.
export function mkAdd(...terms: number[]): Problem & { nc: number } {
  const sum = terms.reduce((a, b) => a + b);
  const used = Math.max(...terms.map(t => digs(t).length));
  const width = Math.max(used, digs(sum).length);
  const padded = terms.map(t => pad(t, width));

  const steps: Step[] = [];
  const forgot: Record<string, number> = {};
  let carry = 0;
  let nc = 0;

  for (let place = 0; place < used; place++) {
    const col = width - 1 - place;
    const digits = padded.map(t => t[col]).filter(d => d != null);
    const made = column(place, col, digits, carry, place == used - 1);

    steps.push(made.step);
    Object.assign(forgot, made.forgot);
    carry = made.carry;
    if (carry) nc++;
  }

  const cols = columns(width);
  const plus = padded.length - 1;
  const rows = [
    carryRow(cols, used),
    ...padded.map((t, i) => ({ cells: [i == plus ? fixed('+') : null, ...t.map((d, c) => fixed(d, c))] })),
    line,
    answerRow(cols),
  ];

  const p = problem<{ nc: number }>({
    text: terms.join(' + '),
    ans: sum,
    nc,
    steps,
    order: answerOrder(cols),
    layout: { kind: 'grid', cols: width + 1, rows },
    near: placeOf(width),
  });
  p.diagnose = vals => (typed(p, vals, forgot) ? FORGOT_CARRY : null);
  return p;
}

export const add: Method = {
  id: 'add',
  make: mkAdd,
  levels: [
    () =>
      pick(
        () => mkAdd(rnd(14, 68), rnd(13, 29)),
        p => p.nc == 1 && p.ans < 100,
      ),
    () =>
      pick(
        () => mkAdd(rnd(124, 689), rnd(113, 289)),
        p => p.nc == 1 && p.ans < 1000,
      ),
    () =>
      pick(
        () => mkAdd(rnd(156, 989), rnd(156, 989)),
        p => p.nc >= 2,
      ),
  ],
};

export const add3: Method = {
  id: 'add3',
  make: mkAdd,
  levels: [
    () =>
      pick(
        () => mkAdd(rnd(12, 45), rnd(12, 45), rnd(11, 39)),
        p => p.nc >= 1,
      ),
    () =>
      pick(
        () => mkAdd(rnd(112, 389), rnd(105, 389), rnd(24, 189)),
        p => p.nc >= 1 && p.ans < 1000,
      ),
  ],
};
