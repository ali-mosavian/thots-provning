import { rnd, digs, pick, input, problem, typedNumber } from './core.ts';
import type { Method, Problem } from './types.ts';

type Form = 'add' | 'sub' | 'mul' | 'div';

interface FormRules {
  text: (a: number, b: number) => string;
  x: (a: number, b: number) => number;
  // the opposite operation that frees x, and what is done to both bowls
  calc: (a: number, b: number) => string;
  how: (a: number) => string;
  // the mistake: the same operation once more
  same: (a: number, b: number) => string;
  wrong: (a: number, b: number) => number;
}

// Vilka tal är x och y: the equals sign is a balance, and x is freed with the opposite operation.
const FORMS: Record<Form, FormRules> = {
  add: {
    text: (a, b) => `x + ${a} = ${b}`,
    x: (a, b) => b - a,
    calc: (a, b) => `${b} − ${a}`,
    how: a => `Ta bort ${a} från båda skålarna`,
    same: (a, b) => `${b} + ${a}`,
    wrong: (a, b) => b + a,
  },
  sub: {
    text: (a, b) => `x − ${a} = ${b}`,
    x: (a, b) => b + a,
    calc: (a, b) => `${b} + ${a}`,
    how: a => `Lägg ${a} i båda skålarna`,
    same: (a, b) => `${b} − ${a}`,
    wrong: (a, b) => b - a,
  },
  mul: {
    text: (a, b) => `${a} · x = ${b}`,
    x: (a, b) => b / a,
    calc: (a, b) => `${b} / ${a}`,
    how: a => `Dela båda skålarna i ${a} lika delar`,
    same: (a, b) => `${b} · ${a}`,
    wrong: (a, b) => b * a,
  },
  div: {
    text: (a, b) => `x / ${a} = ${b}`,
    x: (a, b) => b * a,
    calc: (a, b) => `${b} · ${a}`,
    how: a => `Ta båda skålarna ${a} gånger`,
    same: (a, b) => `${b} / ${a}`,
    wrong: (a, b) => b / a,
  },
};

export function mkEq(form: Form, a: number, b: number): Problem | null {
  const rules = FORMS[form];
  const x = rules.x(a, b);
  if (!Number.isInteger(x) || x < 1) return null;

  const text = rules.text(a, b);
  const calc = rules.calc(a, b);
  const how = rules.how(a);
  const digits = digs(x);

  const cells = digits.map((digit, i) => ({
    id: 'x' + i,
    v: digit,
    ask: i ? 'Skriv nästa siffra i svaret.' : `${how}: x = ${calc}. Räkna ut det och skriv svaret.`,
    hint: `${calc} = ${x}.`,
  }));

  const p = problem({
    text,
    ans: x,
    result: `x = ${x}`,
    steps: [{ say: `Vågen väger jämnt. ${how}: x = ${calc} = ${x}.`, cells }],
    layout: { kind: 'inline', parts: [text, '\n', 'x =', ...digits.map((_, i) => input('x' + i))] },
    pic: { kind: 'scale', left: text.split(' = ')[0], right: String(b) },
  });

  p.diagnose = vals =>
    typedNumber(p, vals) === String(rules.wrong(a, b))
      ? `Du räknade ${rules.same(a, b)}. För att få x ensamt behövs motsatt räknesätt: ${calc}.`
      : null;
  return p;
}

// One of the two forms that undo each other, with x coming out whole: x + a = a + b or x − a = b.
export const addOrSub = (a: number, b: number): Problem | null =>
  rnd(0, 1) ? mkEq('add', a, a + b) : mkEq('sub', a, b);

// a · x = a · b or x / a = b.
export const mulOrDiv = (a: number, b: number): Problem | null =>
  rnd(0, 1) ? mkEq('mul', a, a * b) : mkEq('div', a, b);

export const eq: Method = {
  id: 'eq',
  make: mkEq,
  levels: [
    () => pick(() => addOrSub(5 * rnd(2, 12), 5 * rnd(2, 14))),
    () =>
      pick(() => {
        const a = rnd(2, 9);
        const b = rnd(3, 12);
        const form = rnd(0, 2);

        if (form == 0) return mkEq('mul', a, a * b);
        if (form == 1) return mkEq('div', a, b);
        return mkEq('add', 25 * a, 25 * (a + b));
      }),
  ],
};
