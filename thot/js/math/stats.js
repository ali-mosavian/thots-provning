// Våning 3 · Statistik: reading a chart by the steps of its axis, and the mean as evening out.
import { cap, rnd, any, pick, quiz } from './core.js';

const CROPS = ['korn', 'vete', 'lin', 'dadlar', 'lök', 'fikon'];
// Diagram: `ask` is read (one bar), diff or sum (two bars).
export function mkChart(step, vals, names, ask, i, j, bare) {
  const pic = { kind: 'bars', step, vals, names }, a = vals[i], b = vals[j], n = a / step;
  const axis = !bare && { before: 'Ett steg på axeln är', v: step, say: `Jag tittar på axeln först. Mellan två linjer är det ${step}.`, ask: 'Titta på talen vid axeln. Hur mycket är det mellan två linjer?',
    hint: `Linjerna står vid ${step}, ${2 * step}, ${3 * step}. Ett steg är ${step}.`, wrong: { 1: `Titta på talen vid axeln: ${step}, ${2 * step}, ${3 * step}. Ett steg är mer än 1.` } };
  const about = { text: 'Skördens tavla', lines: [{ pic }] };
  if (ask == 'read') return quiz({ ...about, story: `Diagrammet visar skörden i krus. Hur många krus ${names[i]} är det?`, ans: a, result: `Det är ${a} krus ${names[i]}`, fields: [axis,
    { before: `${cap(names[i])}:`, after: 'krus', v: a, say: `Stapeln för ${names[i]} når ${n} steg upp: ${n} · ${step} = ${a}.`, ask: `Hur många steg når stapeln för ${names[i]}? Varje steg är ${step}.`, hint: `${n} steg: ${n} · ${step} = ${a}.`,
      wrong: { [n]: `Du räknade stegen. Varje steg på axeln är ${step} krus: ${n} · ${step} = ${a}.` } }] });
  const more = ask == 'diff', v = more ? a - b : a + b, calc = `${cap(names[i])} är ${a} och ${names[j]} är ${b}. ${a} ${more ? '−' : '+'} ${b} = ${v}.`;
  return quiz({ ...about, story: more ? `Hur många fler krus ${names[i]} än ${names[j]} är det?` : `Hur många krus ${names[i]} och ${names[j]} är det tillsammans?`, ans: v,
    result: more ? `Det är ${v} fler krus ${names[i]}` : `Tillsammans är det ${v} krus`, fields: [axis,
      { before: more ? 'Skillnaden är' : 'Tillsammans:', after: 'krus', v, say: `Jag läser av båda staplarna. ${calc}`, ask: `Läs av båda staplarna först. Varje steg är ${step}.`, hint: calc }] });
}
const chartOf = (steps, ask, bare) => () => {
  const step = any(steps), names = pick(() => [0, 1, 2, 3].map(() => any(CROPS)), l => new Set(l).size == 4), vals = pick(() => names.map(() => step * rnd(1, 7)), l => new Set(l).size == 4);
  const [i, j] = [0, 1, 2, 3].sort((x, y) => vals[y] - vals[x]).slice(rnd(0, 1));
  return mkChart(step, vals, names, any(ask), i, j, bare);
};
export const chart = { id: 'chart', make: mkChart, levels: [chartOf([2, 5], ['read']), chartOf([10, 20], ['read'], true), chartOf([5, 10, 20], ['diff', 'sum'], true)] };

// Medelvärde: everything together, shared out evenly.
export function mkMean(vals, bare) {
  const n = vals.length, sum = vals.reduce((a, b) => a + b), mean = sum / n, zero = vals.includes(0), list = vals.slice(0, -1).join(', ') + ' och ' + vals.at(-1);
  const count = zero ? `Ett värde är 0, men det räknas ändå. Det är ${n} värden.` : `Det är ${n} värden.`;
  return quiz({ text: `Medelvärdet av ${list}`, story: `${n} arbetslag bär ${list} krus. Vad är medelvärdet?`, ans: mean, result: `Medelvärdet är ${mean}`,
    pic: { kind: 'bars', step: Math.max(1, Math.ceil(Math.max(...vals) / 6)), vals, names: vals.map(() => ''), level: mean }, fields: [
      !bare && { before: 'Summan:', v: sum, say: `Jag lägger ihop allt först: ${vals.join(' + ')} = ${sum}.`, ask: `Lägg ihop alla värden: ${vals.join(' + ')}.`, hint: `${vals.join(' + ')} = ${sum}.` },
      !bare && { before: 'Antal värden:', v: n, say: count, ask: 'Hur många värden är det?', hint: count, wrong: zero ? { [n - 1]: count } : {} },
      { before: 'Medelvärdet:', v: mean, say: `Sedan delar jag summan lika på alla: ${sum} / ${n} = ${mean}. Så högt når staplarna när de jämnas ut.`,
        ask: bare ? 'Lägg ihop alla värden och dela summan med antalet.' : `Dela summan med antalet: ${sum} / ${n}.`, hint: `${vals.join(' + ')} = ${sum}. ${count} ${sum} / ${n} = ${mean}.`,
        wrong: { [sum]: 'Det där är summan. Dela den med antalet värden.', ...(zero && sum % (n - 1) == 0 ? { [sum / (n - 1)]: `${count} Dela med ${n}, inte ${n - 1}.` } : {}) } }] });
}
// values around a chosen mean, so that it always comes out whole
const around = (n, lo, hi, zero) => pick(() => { const m = rnd(lo, hi), v = Array.from({ length: n - 1 }, () => rnd(zero ? m : 1, 2 * m - 1)); if (zero) v[0] = 0; return [...v, n * m - v.reduce((a, b) => a + b)]; },
  v => v.at(-1) > 0 && v.at(-1) < 4 * hi && new Set(v).size > 1).sort(() => Math.random() - .5);
export const mean = { id: 'mean', make: mkMean, levels: [
  () => mkMean(around(rnd(3, 4), 3, 8)),
  () => mkMean(around(rnd(4, 5), 5, 12), true),
  () => mkMean(around(4, 3, 9, true), true)] };
