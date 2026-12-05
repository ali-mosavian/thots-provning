import { PLACE, cap, rnd, digs, pad, pick, fixed, input, line, problem, typed } from './core.js';

// Addition med uppställning: any number of terms, ones first, the carry above the next column.
export function mkAdd(...terms) {
  const sum = terms.reduce((a, b) => a + b), n = Math.max(...terms.map(t => digs(t).length));
  const C = Math.max(n, digs(sum).length), T = terms.map(t => pad(t, C)), steps = [], forgot = {};
  let carry = 0, nc = 0;
  for (let p = 0; p < n; p++) {
    const col = C - 1 - p, ds = T.map(t => t[col]).filter(d => d != null), parts = ds.map(String);
    const bare = ds.reduce((a, b) => a + b, 0), t = bare + carry, k = Math.floor(t / 10), last = p == n - 1, P = cap(PLACE[p]);
    if (carry) parts.push(`minnessiffran ${carry}`);
    const expr = parts.join(' + '), one = parts.length < 2;
    const cells = [{ id: 'r' + col, v: t % 10, col,
      ask: one ? `${P}: här finns bara ${parts[0]}. Skriv den under strecket.` : `${P}: räkna ${expr}. ${t > 9 ? 'Skriv bara sista siffran.' : 'Skriv summan under strecket.'}`,
      hint: one ? `Skriv ${t}.` : `${expr} = ${t}. Skriv ${t % 10}.` }];
    let say = one ? `${P}: här finns bara ${parts[0]}. Skriv ${t}.` : `${P}: ${expr} = ${t}. `, pic;
    forgot['r' + col] = bare % 10;
    if (t > 9) {
      nc++;
      if (last) {
        cells.push({ id: 'r' + (col - 1), v: k, col: col - 1, ask: `${t} har två siffror. Skriv ${k} längst fram.`, hint: `Skriv ${k} längst fram.` });
        say += `Skriv ${t % 10} och ${k} längst fram.`;
        forgot['r' + (col - 1)] = Math.floor(bare / 10);
      } else {
        cells.push({ id: 'c' + (col - 1), v: k, col: col - 1,
          ask: `${t} ${PLACE[p]} är ${k} ${PLACE[p + 1]} och ${t % 10} ${PLACE[p]}. Skriv ${k} som minnessiffra över ${PLACE[p + 1]}en.`,
          hint: `Minnessiffran är ${k}. Den ska stå i den lilla rutan överst.` });
        say += `Skriv ${t % 10} och ${k} som minnessiffra över ${PLACE[p + 1]}en.`;
        if (!p) pic = { kind: 'swap', dir: 'up', ones: t };
      }
    } else if (!one) say += `Skriv ${t}.`;
    steps.push({ say, col, cells, pic, count: { place: p, groups: ds, carried: carry } });
    carry = k;
  }
  const all = T[0].map((_, c) => c);
  const rows = [
    // a carry box over every column that could receive one, so the boxes do not give the answer away
    { sm: true, cells: [null, ...all.map(c => c >= C - n && c < C - 1 ? input('c' + c, c) : null)] },
    ...T.map((t, i) => ({ cells: [i == T.length - 1 ? fixed('+') : null, ...t.map((d, c) => fixed(d, c))] })),
    line,
    { cells: [null, ...all.map(c => input('r' + c, c))] }];
  const p = problem({ text: terms.join(' + '), ans: sum, nc, steps, order: all.reverse().map(c => 'r' + c),
    layout: { kind: 'grid', cols: C + 1, rows }, near: id => `${PLACE[C - 1 - id.slice(1)]}en` });
  p.diagnose = vals => typed(p, vals, forgot) ? 'Du har räknat varje kolumn för sig och glömt minnessiffran. Den ska läggas till i nästa kolumn.' : null;
  return p;
}

export const add = { id: 'add', make: mkAdd, levels: [
  () => pick(() => mkAdd(rnd(14, 68), rnd(13, 29)), p => p.nc == 1 && p.ans < 100),
  () => pick(() => mkAdd(rnd(124, 689), rnd(113, 289)), p => p.nc == 1 && p.ans < 1000),
  () => pick(() => mkAdd(rnd(156, 989), rnd(156, 989)), p => p.nc >= 2)] };

export const add3 = { id: 'add3', make: mkAdd, levels: [
  () => pick(() => mkAdd(rnd(12, 45), rnd(12, 45), rnd(11, 39)), p => p.nc >= 1),
  () => pick(() => mkAdd(rnd(112, 389), rnd(105, 389), rnd(24, 189)), p => p.nc >= 1 && p.ans < 1000)] };
