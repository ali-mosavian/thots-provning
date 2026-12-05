import { PLACE, cap, rnd, digs, pad, pick, fixed, input, line, problem, typed } from './core.js';

// Subtraktion med uppställning. Växling is written in the small boxes over the top number:
// the digit that lends becomes one less, and a zero that is passed through becomes 9.
export function mkSub(a, b) {
  if (b >= a) return null;
  const n = digs(a).length;
  if (digs(a - b).length != n) return null;
  const C = n, A = pad(a, C), B = pad(b, C), cur = A.slice(), steps = [], small = {}, unpaid = {};
  let nc = 0, zero = false;
  for (let p = 0; p < n; p++) {
    const col = C - 1 - p, db = B[col] ?? 0, c = cur[col], P = cap(PLACE[p]), cells = [];
    let say = `${P}: `, pic;
    small['r' + col] = Math.abs(A[col] - db);
    unpaid['r' + col] = A[col] < db ? A[col] + 10 - db : A[col] - db;
    if (c < db) {
      let j = col - 1;
      while (j >= 0 && cur[j] === 0) j--;
      if (j < 0) return null;
      nc++;
      const lender = cur[j], pj = C - 1 - j, r = c + 10 - db;
      cells.push({ id: 'b' + j, v: lender - 1, col: j,
        ask: `${P}: ${c} − ${db} går inte. Växla ett ${PLACE[pj]}: ${lender} blir ${lender - 1}. Skriv ${lender - 1} i den lilla rutan över ${lender}:an.`,
        hint: `Skriv ${lender - 1} över ${lender}:an.` });
      cur[j]--;
      for (let z = j + 1; z < col; z++) {
        zero = true; cur[z] = 9;
        cells.push({ id: 'b' + z, v: 9, col: z,
          ask: `Det fanns inga ${PLACE[C - 1 - z]}. Ett ${PLACE[C - z]} blev 10 ${PLACE[C - 1 - z]}, och ett av dem växlas vidare. Kvar blir 9. Skriv 9 över nollan.`,
          hint: 'Skriv 9 över nollan.' });
      }
      cells.push({ id: 'r' + col, v: r, col, ask: `Nu har du 10 + ${c} = ${c + 10} ${PLACE[p]}. Räkna ${c + 10} − ${db}.`, hint: `${c + 10} − ${db} = ${r}.` });
      say += `${c} − ${db} går inte. Växla ett ${PLACE[pj]}: ${lender} blir ${lender - 1}. ` + (j < col - 1 ? 'Nollan blir 9. ' : '') + `Nu är det ${c + 10} − ${db} = ${r}.`;
      if (!p && j == col - 1) pic = { kind: 'swap', dir: 'down', ones: c };
    } else {
      const low = c !== A[col];
      cells.push({ id: 'r' + col, v: c - db, col,
        ask: B[col] == null ? `${P}: det finns inget att ta bort. Skriv ${c} under strecket.` : low ? `${P}: här står nu ${c}. Räkna ${c} − ${db}.` : `${P}: räkna ${c} − ${db}.`,
        hint: `${c} − ${db} = ${c - db}.` });
      say += (low ? `här står nu ${c}. ` : '') + `${c} − ${db} = ${c - db}.`;
    }
    steps.push({ say, col, cells, pic, count: { place: p, have: c, take: db, lend: c < db } });
  }
  const all = A.map((_, c) => c);
  const rows = [
    { sm: true, cells: [null, ...all.map(c => c < C - 1 ? input('b' + c, c) : null)] },
    { cells: [null, ...A.map((d, c) => fixed(d, c))] },
    { cells: [fixed('−'), ...B.map((d, c) => fixed(d, c))] },
    line,
    { cells: [null, ...all.map(c => input('r' + c, c))] }];
  const p = problem({ text: `${a} − ${b}`, ans: a - b, nc, zero, steps, order: all.reverse().map(c => 'r' + c),
    layout: { kind: 'grid', cols: C + 1, rows }, near: id => `${PLACE[C - 1 - id.slice(1)]}en` });
  p.diagnose = vals =>
    typed(p, vals, small) ? 'Du tog det minsta från det största i varje kolumn. Det översta talet är det du har: räcker det inte måste du växla.'
    : typed(p, vals, unpaid) ? 'Du växlade, men siffran du växlade från blev inte ett mindre. Skriv den nya siffran i den lilla rutan.' : null;
  return p;
}

export const sub = { id: 'sub', make: mkSub, levels: [
  () => pick(() => mkSub(rnd(31, 98), rnd(12, 69)), p => p.nc == 1),
  () => pick(() => mkSub(rnd(211, 989), rnd(24, 689)), p => p.nc == 1 && !p.zero),
  () => pick(() => mkSub(rnd(301, 989), rnd(123, 889)), p => p.nc == 2 || p.zero)] };
