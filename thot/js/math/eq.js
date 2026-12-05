import { rnd, digs, pick, input, problem, typedNumber } from './core.js';

// Vilka tal är x och y: the equals sign is a balance, and x is freed with the opposite operation.
const FORMS = {
  add: { text: (a, b) => `x + ${a} = ${b}`, x: (a, b) => b - a, calc: (a, b) => `${b} − ${a}`, how: a => `Ta bort ${a} från båda skålarna`, same: (a, b) => `${b} + ${a}`, wrong: (a, b) => b + a },
  sub: { text: (a, b) => `x − ${a} = ${b}`, x: (a, b) => b + a, calc: (a, b) => `${b} + ${a}`, how: a => `Lägg ${a} i båda skålarna`, same: (a, b) => `${b} − ${a}`, wrong: (a, b) => b - a },
  mul: { text: (a, b) => `${a} · x = ${b}`, x: (a, b) => b / a, calc: (a, b) => `${b} / ${a}`, how: a => `Dela båda skålarna i ${a} lika delar`, same: (a, b) => `${b} · ${a}`, wrong: (a, b) => b * a },
  div: { text: (a, b) => `x / ${a} = ${b}`, x: (a, b) => b * a, calc: (a, b) => `${b} · ${a}`, how: a => `Ta båda skålarna ${a} gånger`, same: (a, b) => `${b} / ${a}`, wrong: (a, b) => b / a },
};

export function mkEq(form, a, b) {
  const F = FORMS[form], x = F.x(a, b);
  if (!Number.isInteger(x) || x < 1) return null;
  const text = F.text(a, b), calc = F.calc(a, b), ds = digs(x);
  const cells = ds.map((d, i) => ({ id: 'x' + i, v: d,
    ask: i ? 'Skriv nästa siffra i svaret.' : `${F.how(a)}: x = ${calc}. Räkna ut det och skriv svaret.`, hint: `${calc} = ${x}.` }));
  const p = problem({ text, ans: x, result: `x = ${x}`, steps: [{ say: `Vågen väger jämnt. ${F.how(a)}: x = ${calc} = ${x}.`, cells }],
    layout: { kind: 'inline', parts: [text, '\n', 'x =', ...ds.map((_, i) => input('x' + i))] },
    pic: { kind: 'scale', left: text.split(' = ')[0], right: String(b) } });
  p.diagnose = vals => typedNumber(p, vals) === String(F.wrong(a, b))
    ? `Du räknade ${F.same(a, b)}. För att få x ensamt behövs motsatt räknesätt: ${calc}.` : null;
  return p;
}

export const eq = { id: 'eq', make: mkEq, levels: [
  () => pick(() => { const a = 5 * rnd(2, 12), b = 5 * rnd(2, 14); return rnd(0, 1) ? mkEq('add', a, a + b) : mkEq('sub', a, b); }),
  () => pick(() => { const a = rnd(2, 9), b = rnd(3, 12), k = rnd(0, 2); return k == 0 ? mkEq('mul', a, a * b) : k == 1 ? mkEq('div', a, b) : mkEq('add', 25 * a, 25 * (a + b)); })] };
