import { PLACE, cap, rnd, digs, pad, pick, fixed, input, line, problem, typed } from './core.js';
import { mkAdd } from './add.js';
import { mkSub } from './sub.js';

// Multiplikation med uppställning, one-digit multiplier: multiply, then add the carry.
export function mkMul(a, m) {
  const n = digs(a).length, C = digs(a * m).length, A = pad(a, C), steps = [], forgot = {}, early = {};
  let carry = 0, nc = 0, ec = 0;
  for (let p = 0; p < n; p++) {
    const col = C - 1 - p, da = A[col], t = da * m + carry, k = Math.floor(t / 10), last = p == n - 1, P = cap(PLACE[p]);
    const expr = `${m} · ${da} = ${m * da}` + (carry ? `, plus minnessiffran ${carry} = ${t}` : '');
    const cells = [{ id: 'r' + col, v: t % 10, col,
      ask: `${P}: räkna ${m} · ${da}` + (carry ? ` och lägg sedan till minnessiffran ${carry}` : '') + `. ${t > 9 ? 'Skriv bara sista siffran.' : 'Skriv svaret under strecket.'}`,
      hint: `${expr}. Skriv ${t % 10}.` }];
    let say = `${P}: ${expr}. `;
    const e = (da + ec) * m;
    forgot['r' + col] = m * da % 10; early['r' + col] = e % 10; ec = Math.floor(e / 10);
    if (t > 9) {
      if (last) {
        cells.push({ id: 'r' + (col - 1), v: k, col: col - 1, ask: `${t} har två siffror. Skriv ${k} längst fram.`, hint: `Skriv ${k} längst fram.` });
        say += `Skriv ${t % 10} och ${k} längst fram.`;
        forgot['r' + (col - 1)] = Math.floor(m * da / 10); early['r' + (col - 1)] = ec;
      } else {
        nc++;
        cells.push({ id: 'c' + (col - 1), v: k, col: col - 1, ask: `${t} har ${k} tiotal. Skriv ${k} som minnessiffra över nästa siffra.`, hint: `Minnessiffran är ${k}. Den ska stå i den lilla rutan överst.` });
        say += `Skriv ${t % 10} och ${k} som minnessiffra.`;
      }
    } else say += `Skriv ${t}.`;
    carry = k;
    steps.push({ say, col, cells });
  }
  const all = A.map((_, c) => c);
  const rows = [
    { sm: true, cells: [null, ...all.map(c => c >= C - n && c < C - 1 ? input('c' + c, c) : null)] },
    { cells: [null, ...A.map((d, c) => fixed(d, c))] },
    { cells: [fixed('·'), ...all.map(c => c == C - 1 ? fixed(m, c) : null)] },
    line,
    { cells: [null, ...all.map(c => input('r' + c, c))] }];
  const p = problem({ text: `${a} · ${m}`, ans: a * m, nc, steps, order: all.reverse().map(c => 'r' + c),
    layout: { kind: 'grid', cols: C + 1, rows }, near: id => `${PLACE[C - 1 - id.slice(1)]}en`,
    pic: a < 100 ? { kind: 'field', a, m } : null });
  p.diagnose = vals =>
    typed(p, vals, early) ? 'Du lade till minnessiffran före multiplikationen. Multiplicera först, lägg sedan till minnessiffran.'
    : typed(p, vals, forgot) ? 'Du glömde minnessiffran. Den ska läggas till efter multiplikationen i nästa kolumn.' : null;
  return p;
}

// Multiplikation i flera steg: the product is carried on into an addition or a subtraction.
export function mkMulThen(a, m, op, c) {
  const head = mkMul(a, m), next = op == '+' ? mkAdd(a * m, c) : mkSub(a * m, c);
  if (!next) return null;
  // both sheets carry the whole expression, or the player never sees what comes after the multiplication
  const text = `${a} · ${m} ${op} ${c}`, titled = p => ({ ...p, layout: { ...p.layout, story: text } }), after = titled(next);
  return { ...titled(head), text, result: `${a} · ${m} = ${a * m}`, final: next.ans, then: () => after };
}

export const mul = { id: 'mul', make: mkMul, levels: [
  () => pick(() => mkMul(rnd(13, 49), rnd(2, 5)), p => p.nc == 1),
  () => pick(() => mkMul(rnd(112, 489), rnd(2, 6)), p => p.nc >= 1),
  () => pick(() => mkMul(rnd(134, 989), rnd(3, 9)), p => p.nc >= 2)] };

export const mulsteps = { id: 'mulsteps', make: mkMulThen, levels: [
  () => pick(() => mkMulThen(rnd(12, 24), rnd(2, 4), '+', rnd(11, 29))),
  () => pick(() => mkMulThen(rnd(23, 68), rnd(3, 6), rnd(0, 1) ? '+' : '−', rnd(15, 89)))] };
