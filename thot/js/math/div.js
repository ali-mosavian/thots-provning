import { rnd, digs, pick, fixed, input, ringed, raised, line, problem, typedNumber } from './core.js';

const guard = (a, n) => !(a % n) && digs(a)[0] >= n;

// Kort division: from the left, what is left over is written small above, in front of the next digit.
export function mkDiv(a, n) {
  if (!guard(a, n)) return null;
  const D = digs(a), steps = [], ans = a / n;
  let carry = 0, nc = 0;
  D.forEach((d, i) => {
    const cur = carry * 10 + d, q = Math.floor(cur / n), r = cur % n;
    const cells = [{ id: 'q' + i, v: q, col: i,
      ask: (i == 0 ? 'Börja längst till vänster. ' : carry ? `Minnessiffran ${carry} står framför ${d}. Nu är talet ${cur}. ` : 'Nästa siffra. ') + `Hur många hela gånger går ${n} i ${cur}?`,
      hint: cur < n ? `${n} går 0 gånger i ${cur}. Skriv 0.` : `${n} · ${q} = ${n * q}. Skriv ${q}.` }];
    let say = (i == 0 ? 'Börja längst till vänster. ' : carry ? `Minnessiffran ${carry} och ${d} blir ${cur}. ` : '') + `${cur} delat med ${n} är ${q}` + (r ? `, rest ${r}` : '') + `. Skriv ${q}.`;
    if (r) {
      nc++;
      cells.push({ id: 'k' + (i + 1), v: r, col: i + 1,
        ask: `${n} · ${q} = ${n * q}. Det blir ${cur} − ${n * q} = ${r} över. Skriv ${r} som minnessiffra framför ${D[i + 1]}.`,
        hint: `Minnessiffran är ${r}. Den ska stå i den lilla rutan ovanför, framför ${D[i + 1]}.` });
      say += ` Skriv ${r} som minnessiffra framför ${D[i + 1]}.`;
    }
    carry = r;
    steps.push({ say, col: i, cells });
  });
  const num = D.flatMap((d, i) => i ? [raised(input('k' + i, i)), fixed(d, i)] : [fixed(d, i)]).map(ringed);
  const p = problem({ text: `${a} / ${n}`, ans, nc, D, steps, order: D.map((_, i) => 'q' + i),
    layout: { kind: 'inline', parts: [{ frac: [num, [ringed(fixed(n, '*'))]] }, '=', ...D.map((_, i) => input('q' + i, i))] },
    pic: ans < 100 && n <= 4 ? { kind: 'piles', n, tens: Math.floor(ans / 10), ones: ans % 10 } : null });
  p.diagnose = vals => {
    const t = typedNumber(p, vals), s = String(ans);
    return s.includes('0') && t.replace(/0/g, '') === s.replace(/0/g, '')
      ? 'Nollan hamnade fel. När siffran är mindre än nämnaren går den 0 gånger: skriv 0 på just den platsen.' : null;
  };
  return p;
}

// Division med rest: one whole number of times, and what is left over.
export function mkRest(a, n) {
  const q = Math.floor(a / n), r = a % n;
  const p = problem({ text: `${a} / ${n}`, ans: q, rest: r, result: `${a} / ${n} = ${q} rest ${r}`,
    layout: { kind: 'inline', parts: [{ frac: [[String(a)], [String(n)]] }, '=', input('q'), 'rest', input('r')] },
    pic: a <= 40 ? { kind: 'rest', n, q, r } : null,
    steps: [
      { say: `Hur många hela gånger går ${n} i ${a}? ${n} · ${q} = ${n * q}, men ${n} · ${q + 1} = ${n * (q + 1)} är för mycket. Skriv ${q}.`,
        cells: [{ id: 'q', v: q, ask: `Hur många hela gånger går ${n} i ${a}? Tänk på ${n}:ans tabell.`, hint: `${n} · ${q} = ${n * q} och ${n} · ${q + 1} = ${n * (q + 1)}. Det största som får plats är ${q}.` }] },
      { say: `${a} − ${n * q} = ${r}. Det blir ${r} över. Resten är ${r}.`,
        cells: [{ id: 'r', v: r, ask: `${n} · ${q} = ${n * q}. Hur mycket blir över? Räkna ${a} − ${n * q}.`, hint: `${a} − ${n * q} = ${r}.` }] }] });
  p.diagnose = vals => +vals.q < q && vals.q * n + +vals.r == a
    ? `Resten ${vals.r} är större än nämnaren ${n}. Då går ${n} minst en gång till.` : null;
  return p;
}

// Lång division, liggande stolen: divide, multiply, subtract, bring down.
export function mkLong(a, n) {
  if (!guard(a, n)) return null;
  const D = digs(a), cols = D.length + 2, row = () => Array(cols).fill(null), steps = [];
  const quot = row(), top = row();
  D.forEach((d, i) => { quot[i + 1] = input('q' + i, i + 1); top[i + 1] = fixed(d, i + 1); });
  top[cols - 1] = fixed(n, null, 'bar');
  const rows = [{ cells: quot }, line, { cells: top }];
  let carry = 0;
  D.forEach((d, i) => {
    const cur = carry * 10 + d, q = Math.floor(cur / n), prod = n * q, rem = cur - prod, ps = String(prod), col = i + 1, next = D[i + 1];
    const under = row(), left = row();
    const cells = [{ id: 'q' + i, v: q, col,
      ask: (i ? '' : 'Börja längst till vänster. ') + `Hur många hela gånger går ${n} i ${cur}? Skriv svaret överst.`, hint: `${n} · ${q} = ${prod}. Skriv ${q} överst.` }];
    [...ps].forEach((ch, k) => {
      const c = col - (ps.length - 1 - k), id = `p${i}_${k}`;
      under[c] = input(id, c);
      cells.push({ id, v: +ch, col: c, ask: k ? `Skriv nästa siffra i ${prod}.` : `Multiplicera: ${n} · ${q} = ${prod}. Skriv ${prod} under ${cur}.`, hint: `${n} · ${q} = ${prod}.` });
    });
    under[col - ps.length] = fixed('−');
    left[col] = input('m' + i, col);
    cells.push({ id: 'm' + i, v: rem, col, ask: `Subtrahera: ${cur} − ${prod}. Skriv det som blir över under strecket.`, hint: `${cur} − ${prod} = ${rem}.` });
    if (next != null) {
      left[col + 1] = input('t' + i, col + 1);
      cells.push({ id: 't' + i, v: next, col: col + 1, ask: `Ta ner nästa siffra, ${next}, bredvid ${rem}.`, hint: `Skriv ${next} bredvid ${rem}.` });
    }
    rows.push({ cells: under }, line, { cells: left });
    steps.push({ col, cells, say: `${cur} delat med ${n} är ${q}. ${n} · ${q} = ${prod}, och ${cur} − ${prod} = ${rem}.` + (next != null ? ` Ta ner ${next}.` : ' Det går jämnt ut.') });
    carry = rem;
  });
  return problem({ text: `${a} / ${n}`, ans: a / n, D, steps, layout: { kind: 'grid', cols, rows, dense: true } });
}

const even = (lo, hi, nlo, nhi) => { const n = rnd(nlo, nhi); return [n * rnd(lo, hi), n]; };

export const div = { id: 'div', make: mkDiv, levels: [
  () => pick(() => mkDiv(...even(12, 49, 2, 4)), p => p.nc == 1 && p.D.length == 2),
  () => pick(() => mkDiv(...even(101, 333, 2, 4)), p => p.D.length == 3),
  () => pick(() => mkDiv(...even(101, 499, 2, 7)), p => p.nc >= 1 && p.D.length == 3)] };

export const rest = { id: 'rest', make: mkRest, levels: [
  () => { const n = rnd(2, 5), q = rnd(2, 9); return mkRest(n * q + rnd(1, n - 1), n); },
  () => { const n = rnd(3, 9), q = rnd(2, 9); return mkRest(n * q + rnd(1, n - 1), n); }] };

export const longdiv = { id: 'longdiv', make: mkLong, levels: [
  () => pick(() => mkLong(...even(12, 49, 2, 5)), p => p.D.length == 2),
  () => pick(() => mkLong(...even(101, 333, 2, 6)), p => p.D.length == 3)] };
