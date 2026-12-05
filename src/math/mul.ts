import { PLACE, cap, rnd, digs, pad, pick, fixed, line, problem, typed } from './core.ts';
import { answerOrder, answerRow, carryRow, columns, frontCell, placeOf } from './columns.ts';
import { mkAdd } from './add.ts';
import { mkSub } from './sub.ts';
import type { Cell, Method, PlusMinus, Problem, Step } from './types.ts';

const CARRY_FIRST =
  'Du lade till minnessiffran före multiplikationen. Multiplicera först, lägg sedan till minnessiffran.';
const FORGOT_CARRY = 'Du glömde minnessiffran. Den ska läggas till efter multiplikationen i nästa kolumn.';

function column(place: number, col: number, digit: number, m: number, carried: number, last: boolean): Step {
  const name = cap(PLACE[place]);
  const total = digit * m + carried;
  const ones = total % 10;
  const carry = Math.floor(total / 10);
  const expr =
    `${m} · ${digit} = ${m * digit}` + (carried ? `, plus minnessiffran ${carried} = ${total}` : '');

  const cells: Cell[] = [
    {
      id: 'r' + col,
      v: ones,
      col,
      ask:
        `${name}: räkna ${m} · ${digit}` +
        (carried ? ` och lägg sedan till minnessiffran ${carried}` : '') +
        `. ${total > 9 ? 'Skriv bara sista siffran.' : 'Skriv svaret under strecket.'}`,
      hint: `${expr}. Skriv ${ones}.`,
    },
  ];
  let say = `${name}: ${expr}. `;

  if (total > 9 && last) {
    cells.push(frontCell(total, col));
    say += `Skriv ${ones} och ${carry} längst fram.`;
  } else if (total > 9) {
    cells.push({
      id: 'c' + (col - 1),
      v: carry,
      col: col - 1,
      ask: `${total} har ${carry} tiotal. Skriv ${carry} som minnessiffra över nästa siffra.`,
      hint: `Minnessiffran är ${carry}. Den ska stå i den lilla rutan överst.`,
    });
    say += `Skriv ${ones} och ${carry} som minnessiffra.`;
  } else {
    say += `Skriv ${total}.`;
  }

  return { say, col, cells };
}

// Multiplikation med uppställning, one-digit multiplier: multiply, then add the carry.
export function mkMul(a: number, m: number): Problem & { nc: number } {
  const digits = digs(a);
  const used = digits.length;
  const width = digs(a * m).length;

  const steps: Step[] = [];
  // what stands in the answer when the carry is forgotten, and when it is added before the multiplication
  const forgot: Record<string, number> = {};
  const early: Record<string, number> = {};
  let carry = 0;
  let earlyCarry = 0;
  let nc = 0;

  for (let place = 0; place < used; place++) {
    const col = width - 1 - place;
    const digit = digits[used - 1 - place];
    const last = place == used - 1;
    const total = digit * m + carry;
    const hasty = (digit + earlyCarry) * m;

    steps.push(column(place, col, digit, m, carry, last));

    forgot['r' + col] = (m * digit) % 10;
    early['r' + col] = hasty % 10;
    earlyCarry = Math.floor(hasty / 10);

    if (total > 9 && last) {
      forgot['r' + (col - 1)] = Math.floor((m * digit) / 10);
      early['r' + (col - 1)] = earlyCarry;
    } else if (total > 9) {
      nc++;
    }
    carry = Math.floor(total / 10);
  }

  const cols = columns(width);
  const rows = [
    carryRow(cols, used),
    { cells: [null, ...pad(a, width).map((d, c) => fixed(d, c))] },
    { cells: [fixed('·'), ...cols.map(c => (c == width - 1 ? fixed(m, c) : null))] },
    line,
    answerRow(cols),
  ];

  const p = problem<{ nc: number }>({
    text: `${a} · ${m}`,
    ans: a * m,
    nc,
    steps,
    order: answerOrder(cols),
    layout: { kind: 'grid', cols: width + 1, rows },
    near: placeOf(width),
    pic: a < 100 ? { kind: 'field', a, m } : null,
  });
  p.diagnose = vals => (typed(p, vals, early) ? CARRY_FIRST : typed(p, vals, forgot) ? FORGOT_CARRY : null);
  return p;
}

// Multiplikation i flera steg: the product is carried on into an addition or a subtraction.
export function mkMulThen(a: number, m: number, op: PlusMinus, c: number): Problem | null {
  const head = mkMul(a, m);
  const next = op == '+' ? mkAdd(a * m, c) : mkSub(a * m, c);
  if (!next) return null;

  // both sheets carry the whole expression, or the player never sees what comes after the multiplication
  const text = `${a} · ${m} ${op} ${c}`;
  const titled = <P extends Problem>(p: P): P => ({ ...p, layout: { ...p.layout, story: text } });
  const after = titled(next);

  return { ...titled(head), text, result: `${a} · ${m} = ${a * m}`, final: next.ans, then: () => after };
}

export const mul: Method = {
  id: 'mul',
  make: mkMul,
  levels: [
    () =>
      pick(
        () => mkMul(rnd(13, 49), rnd(2, 5)),
        p => p.nc == 1,
      ),
    () =>
      pick(
        () => mkMul(rnd(112, 489), rnd(2, 6)),
        p => p.nc >= 1,
      ),
    () =>
      pick(
        () => mkMul(rnd(134, 989), rnd(3, 9)),
        p => p.nc >= 2,
      ),
  ],
};

export const mulsteps: Method = {
  id: 'mulsteps',
  make: mkMulThen,
  levels: [
    () => pick(() => mkMulThen(rnd(12, 24), rnd(2, 4), '+', rnd(11, 29))),
    () => pick(() => mkMulThen(rnd(23, 68), rnd(3, 6), rnd(0, 1) ? '+' : '−', rnd(15, 89))),
  ],
};
