import { rnd, pick, quiz } from '../core.ts';
import type { Method, Problem } from '../types.ts';

// Huvudräkning, addition: each kind of number on its own, then the parts together.
export function mkHeadAdd(a: number, b: number, bare?: boolean): Problem {
  const tensA = a - (a % 10);
  const tensB = b - (b % 10);
  const onesA = a % 10;
  const onesB = b % 10;
  const tens = tensA + tensB;
  const ones = onesA + onesB;
  const sum = a + b;

  return quiz({
    text: `${a} + ${b}`,
    lines: [`${a} + ${b}`],
    ans: sum,
    fields: [
      !bare && {
        before: `${tensA} + ${tensB} =`,
        v: tens,
        say: `Jag tar talsorterna var för sig. Tiotalen först: ${tensA} + ${tensB} = ${tens}.`,
        ask: `Ta tiotalen först: ${tensA} + ${tensB}.`,
        hint: `${tensA} + ${tensB} = ${tens}.`,
      },
      !bare && {
        before: `${onesA} + ${onesB} =`,
        v: ones,
        say: `Sedan entalen: ${onesA} + ${onesB} = ${ones}.`,
        ask: `Nu entalen: ${onesA} + ${onesB}.`,
        hint: `${onesA} + ${onesB} = ${ones}.`,
      },
      {
        before: bare ? '=' : `${tens} + ${ones} =`,
        same: bare,
        v: sum,
        say: `Till sist lägger jag ihop delarna: ${tens} + ${ones} = ${sum}.`,
        ask: bare
          ? 'Räkna i huvudet: tiotalen för sig, entalen för sig, och lägg ihop delarna.'
          : `Lägg ihop delarna: ${tens} + ${ones}.`,
        hint: `${tensA} + ${tensB} = ${tens} och ${onesA} + ${onesB} = ${ones}. Tillsammans ${sum}.`,
        wrong:
          ones > 9
            ? { [sum - 10]: `Entalen blev ${ones}. Det är ett tiotal till: ${tens} + ${ones} = ${sum}.` }
            : {},
      },
    ],
  });
}

const onesGoOver = (a: number, b: number): boolean => (a % 10) + (b % 10) > 9;

export const headadd: Method = {
  id: 'headadd',
  make: mkHeadAdd,
  levels: [
    () =>
      pick(
        () => mkHeadAdd(rnd(13, 49), rnd(12, 39)),
        p => p.ans < 100,
      ),
    () => {
      const [a, b] = pick<[number, number]>(
        () => [rnd(15, 68), rnd(14, 29)],
        ([a, b]) => onesGoOver(a, b) && a + b < 100,
      );
      return mkHeadAdd(a, b, true);
    },
    () => {
      const [a, b] = pick<[number, number]>(
        () => [rnd(45, 89), rnd(36, 89)],
        ([a, b]) => onesGoOver(a, b) && a + b > 100,
      );
      return mkHeadAdd(a, b, true);
    },
  ],
};

// Huvudräkning, subtraktion: count up from the smaller number, by way of the next ten.
export function mkHeadSub(a: number, b: number, bare?: boolean): Problem | null {
  const up = Math.ceil(b / 10) * 10;
  const hop1 = up - b;
  const hop2 = a - up;
  const diff = a - b;
  if (hop1 < 1 || hop2 < 1) return null;

  // the smaller digit taken from the larger in each place
  const swapped = Math.abs(Math.floor(a / 10) - Math.floor(b / 10)) * 10 + Math.abs((a % 10) - (b % 10));

  return quiz({
    text: `${a} − ${b}`,
    lines: [`${a} − ${b}`],
    ans: diff,
    pic: { kind: 'hops', marks: [b, up, a], hops: [`+ ${hop1}`, `+ ${hop2}`] },
    fields: [
      !bare && {
        before: `Från ${b} till ${up}:`,
        v: hop1,
        say: `Jag räknar uppåt från ${b}. Först till närmaste tiotal: från ${b} till ${up} är det ${hop1}.`,
        ask: `Räkna uppåt från ${b}. Hur långt är det till ${up}?`,
        hint: `${b} + ${hop1} = ${up}.`,
      },
      !bare && {
        before: `Från ${up} till ${a}:`,
        v: hop2,
        say: `Sedan från ${up} till ${a}: det är ${hop2}.`,
        ask: `Hur långt är det från ${up} till ${a}?`,
        hint: `${up} + ${hop2} = ${a}.`,
      },
      {
        before: bare ? '=' : `${hop1} + ${hop2} =`,
        same: bare,
        v: diff,
        say: `Hoppen tillsammans: ${hop1} + ${hop2} = ${diff}. Så ${a} − ${b} = ${diff}.`,
        ask: bare
          ? `Räkna uppåt från ${b}: först till ${up}, sedan till ${a}.`
          : `Lägg ihop hoppen: ${hop1} + ${hop2}.`,
        hint:
          `Från ${b} till ${up} är det ${hop1}, och från ${up} till ${a} är det ${hop2}. ` +
          `${hop1} + ${hop2} = ${diff}.`,
        wrong: {
          [swapped]:
            'Du tog den minsta siffran från den största i varje talsort. ' +
            `Räkna uppåt i stället: från ${b} till ${up}, och sedan till ${a}.`,
        },
      },
    ],
  });
}

// A difference where the ones of the lower number are the larger, so that it cannot be taken place by place.
const borrow = (lo: number, hi: number, bare?: boolean) => (): Problem =>
  pick(() => {
    const a = rnd(lo, hi);
    const b = rnd(13, Math.min(a - 11, 89));
    return a % 10 < b % 10 && mkHeadSub(a, b, bare);
  });

export const headsub: Method = {
  id: 'headsub',
  make: mkHeadSub,
  levels: [borrow(31, 96), borrow(31, 96, true), borrow(101, 186, true)],
};
