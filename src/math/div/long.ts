import { digs, fixed, input, line, problem } from '../core.ts';
import { dividesFromTheLeft } from './short.ts';
import type { Box, BoxRow, Cell, Problem, RuleRow, Step } from '../types.ts';

type Row = (Box | null)[];

interface Turn {
  step: Step;
  // the product under the number being divided, and under the line what is left with the next digit beside it
  under: Row;
  left: Row;
  rem: number;
}

// One digit of the quotient: divide, multiply, subtract, bring down. `next` is the digit to bring down.
function turn(i: number, cur: number, n: number, next: number | undefined, emptyRow: () => Row): Turn {
  const col = i + 1;
  const q = Math.floor(cur / n);
  const prod = n * q;
  const rem = cur - prod;
  const prodDigits = String(prod);
  const under = emptyRow();
  const left = emptyRow();

  const cells: Cell[] = [
    {
      id: 'q' + i,
      v: q,
      col,
      ask:
        (i ? '' : 'Börja längst till vänster. ') +
        `Hur många hela gånger går ${n} i ${cur}? Skriv svaret överst.`,
      hint: `${n} · ${q} = ${prod}. Skriv ${q} överst.`,
    },
  ];

  [...prodDigits].forEach((digit, k) => {
    const c = col - (prodDigits.length - 1 - k);
    const id = `p${i}_${k}`;

    under[c] = input(id, c);
    cells.push({
      id,
      v: +digit,
      col: c,
      ask: k
        ? `Skriv nästa siffra i ${prod}.`
        : `Multiplicera: ${n} · ${q} = ${prod}. Skriv ${prod} under ${cur}.`,
      hint: `${n} · ${q} = ${prod}.`,
    });
  });
  under[col - prodDigits.length] = fixed('−');

  left[col] = input('m' + i, col);
  cells.push({
    id: 'm' + i,
    v: rem,
    col,
    ask: `Subtrahera: ${cur} − ${prod}. Skriv det som blir över under strecket.`,
    hint: `${cur} − ${prod} = ${rem}.`,
  });

  if (next != null) {
    left[col + 1] = input('t' + i, col + 1);
    cells.push({
      id: 't' + i,
      v: next,
      col: col + 1,
      ask: `Ta ner nästa siffra, ${next}, bredvid ${rem}.`,
      hint: `Skriv ${next} bredvid ${rem}.`,
    });
  }

  const say =
    `${cur} delat med ${n} är ${q}. ${n} · ${q} = ${prod}, och ${cur} − ${prod} = ${rem}.` +
    (next != null ? ` Ta ner ${next}.` : ' Det går jämnt ut.');

  return { step: { col, cells, say }, under, left, rem };
}

// Lång division, liggande stolen: divide, multiply, subtract, bring down.
export function mkLong(a: number, n: number): (Problem & { D: number[] }) | null {
  if (!dividesFromTheLeft(a, n)) return null;

  const D = digs(a);
  // a column in front for the minus signs, and one behind for the divisor
  const cols = D.length + 2;
  const emptyRow = (): Row => Array<Box | null>(cols).fill(null);

  const quotient = emptyRow();
  const dividend = emptyRow();
  D.forEach((d, i) => {
    quotient[i + 1] = input('q' + i, i + 1);
    dividend[i + 1] = fixed(d, i + 1);
  });
  dividend[cols - 1] = fixed(n, null, 'bar');

  const rows: (BoxRow | RuleRow)[] = [{ cells: quotient }, line, { cells: dividend }];
  const steps: Step[] = [];
  let carry = 0;

  D.forEach((d, i) => {
    const made = turn(i, carry * 10 + d, n, D[i + 1], emptyRow);

    rows.push({ cells: made.under }, line, { cells: made.left });
    steps.push(made.step);
    carry = made.rem;
  });

  return problem<{ D: number[] }>({
    text: `${a} / ${n}`,
    ans: a / n,
    D,
    steps,
    layout: { kind: 'grid', cols, rows, dense: true },
  });
}
