import { digs, fixed, input, ringed, raised, problem, typedNumber } from '../core.ts';
import type { Cell, Problem, Step } from '../types.ts';

const ZERO_MISPLACED =
  'Nollan hamnade fel. När siffran är mindre än nämnaren går den 0 gånger: skriv 0 på just den platsen.';

// The written divisions take a number that n goes evenly into, and into its first digit at least once.
export const dividesFromTheLeft = (a: number, n: number): boolean => !(a % n) && digs(a)[0] >= n;

// One digit of the dividend, with what was left over before it; `next` is the digit after it.
function column(i: number, digit: number, n: number, carried: number, next: number): Step {
  const cur = carried * 10 + digit;
  const q = Math.floor(cur / n);
  const left = cur % n;

  const askStart =
    i == 0
      ? 'Börja längst till vänster. '
      : carried
        ? `Minnessiffran ${carried} står framför ${digit}. Nu är talet ${cur}. `
        : 'Nästa siffra. ';
  const sayStart =
    i == 0
      ? 'Börja längst till vänster. '
      : carried
        ? `Minnessiffran ${carried} och ${digit} blir ${cur}. `
        : '';

  const cells: Cell[] = [
    {
      id: 'q' + i,
      v: q,
      col: i,
      ask: askStart + `Hur många hela gånger går ${n} i ${cur}?`,
      hint: cur < n ? `${n} går 0 gånger i ${cur}. Skriv 0.` : `${n} · ${q} = ${n * q}. Skriv ${q}.`,
    },
  ];
  let say = sayStart + `${cur} delat med ${n} är ${q}` + (left ? `, rest ${left}` : '') + `. Skriv ${q}.`;

  if (left) {
    cells.push({
      id: 'k' + (i + 1),
      v: left,
      col: i + 1,
      ask:
        `${n} · ${q} = ${n * q}. Det blir ${cur} − ${n * q} = ${left} över. ` +
        `Skriv ${left} som minnessiffra framför ${next}.`,
      hint: `Minnessiffran är ${left}. Den ska stå i den lilla rutan ovanför, framför ${next}.`,
    });
    say += ` Skriv ${left} som minnessiffra framför ${next}.`;
  }

  return { say, col: i, cells };
}

// Kort division: from the left, what is left over is written small above, in front of the next digit.
export function mkDiv(a: number, n: number): (Problem & { nc: number; D: number[] }) | null {
  if (!dividesFromTheLeft(a, n)) return null;

  const D = digs(a);
  const ans = a / n;
  const steps: Step[] = [];
  let carry = 0;
  let nc = 0;

  D.forEach((digit, i) => {
    steps.push(column(i, digit, n, carry, D[i + 1]));
    carry = (carry * 10 + digit) % n;
    if (carry) nc++;
  });

  const dividend = D.flatMap((d, i) => (i ? [raised(input('k' + i, i)), fixed(d, i)] : [fixed(d, i)])).map(
    ringed,
  );
  const answer = D.map((_, i) => input('q' + i, i));

  const p = problem<{ nc: number; D: number[] }>({
    text: `${a} / ${n}`,
    ans,
    nc,
    D,
    steps,
    order: D.map((_, i) => 'q' + i),
    layout: { kind: 'inline', parts: [{ frac: [dividend, [ringed(fixed(n, '*'))]] }, '=', ...answer] },
    pic: ans < 100 && n <= 4 ? { kind: 'piles', n, tens: Math.floor(ans / 10), ones: ans % 10 } : null,
  });

  p.diagnose = vals => {
    const written = typedNumber(p, vals);
    const right = String(ans);
    const onlyZerosDiffer = written.replace(/0/g, '') === right.replace(/0/g, '');

    return right.includes('0') && onlyZerosDiffer ? ZERO_MISPLACED : null;
  };
  return p;
}
