import { cap, rnd, any, pick, quiz, sp } from '../core.ts';
import { noll } from './words.ts';
import type { Method, Problem } from '../types.ts';

const trailingZeros = (n: number): number => String(n).length - String(n).replace(/0+$/, '').length;

// Tal som slutar på noll: work without the zeros, then put them back.
export function mkZeros(a: number, b: number, bare?: boolean): Problem {
  const zerosA = trailingZeros(a);
  const zerosB = trailingZeros(b);
  const x = a / 10 ** zerosA;
  const y = b / 10 ** zerosB;
  const zeros = zerosA + zerosB;
  const bareProduct = `${x} · ${y} = ${x * y}.`;

  const taken: [number, number][] = [
    [zerosA, a],
    [zerosB, b],
  ];
  const from = taken
    .filter(([count]) => count)
    .map(([count, n]) => `${count} från ${sp(n)}`)
    .join(' och ');

  return quiz({
    text: `${sp(a)} · ${sp(b)}`,
    lines: [`${sp(a)} · ${sp(b)}`],
    ans: a * b,
    fields: [
      !bare && {
        before: `${x} · ${y} =`,
        v: x * y,
        say: `Jag räknar utan nollorna först: ${bareProduct}`,
        ask: `Räkna utan nollorna först: ${x} · ${y}.`,
        hint: bareProduct,
      },
      !bare && {
        before: 'Nollor att sätta tillbaka:',
        v: zeros,
        say: `Sedan sätter jag tillbaka nollorna: ${from}. Det är ${noll(zeros)}.`,
        ask: 'Hur många nollor tog du bort ur de två talen?',
        hint: `${cap(from)}: ${noll(zeros)}.`,
      },
      {
        before: '=',
        same: bare,
        v: a * b,
        say: `${x * y} och ${noll(zeros)} efter: ${sp(a * b)}.`,
        ask: bare
          ? `Räkna ${x} · ${y} först och sätt sedan tillbaka nollorna.`
          : `Skriv ${x * y} och sätt ${noll(zeros)} efter.`,
        hint:
          `${bareProduct} ` +
          ((x * y) % 10 ? '' : `Nollan i ${x * y} hör till svaret. `) +
          `Sätt ${noll(zeros)} efter: ${sp(a * b)}.`,
      },
    ],
  });
}

// Division: the same number of zeros taken from both. The task is q · y · 10^(i+j) / y · 10^j.
export function mkZeroDiv(q: number, y: number, i: number, j: number): Problem {
  const a = q * y * 10 ** (i + j);
  const b = y * 10 ** j;
  const how =
    `Jag tar bort ${noll(j)} ur båda talen. ` +
    `Då står det ${sp(a / 10 ** j)} / ${y}, och det är ${sp(a / b)}.`;

  return quiz({
    text: `${sp(a)} / ${sp(b)}`,
    lines: [`${sp(a)} / ${sp(b)}`],
    ans: a / b,
    fields: [
      {
        before: '=',
        same: true,
        v: a / b,
        say: how,
        ask: `Ta bort ${noll(j)} ur båda talen och räkna sedan.`,
        hint: how,
      },
    ],
  });
}

const tens = (x: number, zeros: number): number => x * 10 ** zeros;

const startsWith0or5 = (a: number, b: number): boolean => /[05]/.test(String(a)[0] + String(b)[0]);

export const zerosM: Method = {
  id: 'zeros',
  make: mkZeros,
  levels: [
    () => {
      const [a, b] = pick<[number, number]>(
        () => [tens(rnd(2, 9), rnd(0, 2)), tens(rnd(2, 9), rnd(0, 2))],
        ([a, b]) => (a * b) % 10 == 0 && a * b < 1e5 && !startsWith0or5(a, b),
      );
      return mkZeros(a, b);
    },
    () => {
      const [a, b] = pick<[number, number]>(
        () => [tens(any([2, 4, 5, 6, 8]), rnd(1, 2)), tens(any([5, 5, 4, 6]), rnd(0, 2))],
        ([a, b]) => a * b < 1e6,
      );
      return mkZeros(a, b, true);
    },
    () => mkZeroDiv(rnd(2, 9), rnd(2, 9), rnd(0, 1), rnd(1, 2)),
  ],
};
