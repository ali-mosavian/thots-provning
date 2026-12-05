// Våning 5 och 6 · Enheter: length, volume and weight share one way of thinking. A smaller unit needs more of them,
// and numbers are only added once they are in the same unit.
import { cap, rnd, any, pick, quiz, sp } from './core.js';

// The units of each kind from the largest down, and how many of the next one makes one.
const KINDS = {
  length: { units: ['mil', 'km', 'm', 'dm', 'cm', 'mm'], by: [10, 1000, 10, 10, 10] },
  volume: { units: ['l', 'dl', 'cl', 'ml'], by: [10, 10, 10] },
  weight: { units: ['ton', 'kg', 'hg', 'g'], by: [1000, 10, 100] },
};
const per = (K, i, j) => K.by.slice(i, j).reduce((a, b) => a * b, 1);
const stairs = (K, i, j, down = true) => ({ kind: 'stairs', units: K.units.slice(i, j + 1), by: K.by.slice(i, j), from: down ? 0 : j - i, to: down ? j - i : 0 });

// Enhetsbyte, either way: k of the larger unit i, written in the smaller unit j (`up` asks it the other way round).
export function mkUnit(kind, i, j, k, up, bare) {
  const K = KINDS[kind], big = K.units[i], small = K.units[j], f = per(K, i, j), fact = `1 ${big} är ${sp(f)} ${small}.`;
  const known = !bare && { before: `1 ${big} =`, after: small, v: f, say: fact, ask: `Hur många ${small} går det på 1 ${big}?`, hint: fact };
  if (up) return quiz({ text: `${sp(k * f)} ${small}`, ans: k, result: `${sp(k * f)} ${small} = ${k} ${big}`, pic: stairs(K, i, j, false), fields: [known,
    { before: `${sp(k * f)} ${small} =`, after: big, v: k, say: `En större enhet, då behövs färre: ${sp(k * f)} / ${sp(f)} = ${k}.`, ask: `${fact} Hur många ${big} är ${sp(k * f)} ${small}?`, hint: `${fact} ${sp(k * f)} / ${sp(f)} = ${k}.` }] });
  return quiz({ text: `${k} ${big}`, ans: k * f, result: `${k} ${big} = ${sp(k * f)} ${small}`, pic: stairs(K, i, j), fields: [known,
    { before: `${k} ${big} =`, after: small, v: k * f, say: `En mindre enhet, då behövs fler: ${k} · ${sp(f)} = ${sp(k * f)}.`, ask: `${fact} Hur många ${small} är ${k} ${big}?`, hint: `${fact} ${k} · ${sp(f)} = ${sp(k * f)}.` }] });
}
// Blandade enheter: how many whole large ones, and what is left over; or both together in the small unit.
export function mkMixed(kind, i, j, a, b, join) {
  const K = KINDS[kind], big = K.units[i], small = K.units[j], f = per(K, i, j), all = a * f + b, fact = `1 ${big} är ${sp(f)} ${small}.`;
  if (join) return quiz({ text: `${a} ${big} ${b} ${small}`, ans: all, result: `${a} ${big} ${b} ${small} = ${sp(all)} ${small}`, fields: [
    { before: `${a} ${big} ${b} ${small} =`, after: small, v: all, say: `${fact} ${a} ${big} är ${sp(a * f)} ${small}, och ${b} till: ${sp(all)} ${small}.`, ask: `Gör om ${a} ${big} till ${small} först. Lägg sedan till ${b}.`,
      hint: `${a} ${big} är ${sp(a * f)} ${small}. ${sp(a * f)} + ${b} = ${sp(all)}.`, wrong: b < 10 && f == 100 ? { [a * f + b * 10]: `${b} ${small} är inte ${b * 10} ${small}. ${a} ${big} är ${sp(a * f)} ${small}, och ${b} till blir ${sp(all)}.` } : {} }] });
  const how = `${fact} I ${sp(all)} ${small} ryms ${a} hela ${big}, och ${b} ${small} blir över.`;
  return quiz({ text: `${sp(all)} ${small}`, ans: a, result: `${sp(all)} ${small} = ${a} ${big} ${b} ${small}`, fields: [
    { before: `${sp(all)} ${small} =`, after: big, v: a, say: how, ask: `${fact} Hur många hela ${big} ryms i ${sp(all)} ${small}?`, hint: how },
    { same: true, after: small, v: b, say: `${b} ${small} blir över.`, ask: `Hur många ${small} blir över?`, hint: how }] });
}
// Räkna med enheter: the same unit first. `mixed` asks for the answer in both units.
export function mkUnitSum(kind, i, j, a, b, op = '+', bare, mixed) {
  const K = KINDS[kind], big = K.units[i], small = K.units[j], f = per(K, i, j), A = a * f, r = op == '+' ? A + b : A - b, conv = `${a} ${big} är ${sp(A)} ${small}.`, first = `Jag gör om till samma enhet först: ${conv}`;
  const calc = `${sp(A)} ${op} ${b} = ${sp(r)} ${small}`;
  return quiz({ text: `${a} ${big} ${op} ${b} ${small}`, lines: [`${a} ${big} ${op} ${b} ${small}`], ans: r, result: `${a} ${big} ${op} ${b} ${small} = ${mixed ? `${Math.floor(r / f)} ${big} ${r % f} ${small}` : `${sp(r)} ${small}`}`, fields: [
    !bare && { before: `${a} ${big} =`, after: small, v: A, say: first, ask: `Gör om till samma enhet först. Hur många ${small} är ${a} ${big}?`, hint: `1 ${big} är ${sp(f)} ${small}. ${a} ${big} är ${sp(A)} ${small}.` },
    !mixed && { before: bare ? '=' : `${sp(A)} ${op} ${b} =`, after: small, v: r, say: `Nu är enheten densamma: ${calc}.`, ask: bare ? `Gör om ${a} ${big} till ${small} först, och räkna sedan.` : `Nu är enheten densamma. Räkna ${sp(A)} ${op} ${b}.`, hint: `${conv} ${cap(calc)}.` },
    mixed && { before: '=', after: big, v: Math.floor(r / f), say: `${first} ${cap(calc)}. Det är ${Math.floor(r / f)} ${big} och ${r % f} ${small}.`, ask: `Räkna i ${small} först: ${sp(A)} ${op} ${b}. Hur många hela ${big} blir det?`, hint: `${cap(calc)}. Det är ${Math.floor(r / f)} ${big} och ${r % f} ${small}.` },
    mixed && { same: true, after: small, v: r % f, say: `${r % f} ${small} blir över.`, ask: `Och hur många ${small} blir över?`, hint: `${cap(calc)}. Det är ${Math.floor(r / f)} ${big} och ${r % f} ${small}.` }] });
}
// Väg upp: what must lie in the other bowl for the scale to balance.
export function mkBalance(k, have) {
  const all = k * 1000, need = all - have;
  return quiz({ text: `${k} kg = ${have} g + ?`, story: `Vågen ska väga jämnt. I den ena skålen ligger ${k} kg, i den andra ${have} g. Hur mycket fattas?`, ans: need, result: `${k} kg = ${have} g + ${sp(need)} g`,
    pic: { kind: 'scale', left: `${k} kg`, right: `${have} g + ?` }, fields: [
      { before: `${k} kg =`, after: 'g', v: all, say: `Jag gör om till samma enhet först: ${k} kg är ${sp(all)} g.`, ask: `Hur många gram är ${k} kg?`, hint: `1 kg är 1 000 g. ${k} kg är ${sp(all)} g.` },
      { before: 'Det fattas', after: 'g', v: need, say: `Sedan tar jag bort det som redan ligger där: ${sp(all)} − ${have} = ${sp(need)} g.`, ask: `Räkna ${sp(all)} − ${have}.`, hint: `${sp(all)} − ${have} = ${sp(need)}.` }] });
}

const unit = (id, kind, down, split, far) => ({ id, make: (...a) => mkUnit(kind, ...a), levels: [
  () => { const [i, j] = any(down); return mkUnit(kind, i, j, rnd(2, 9)); },
  () => { const [i, j] = any(split), f = per(KINDS[kind], i, j); return rnd(0, 1) ? mkUnit(kind, i, j, rnd(2, 9), true, true) : mkMixed(kind, i, j, rnd(1, 6), f >= 100 ? 5 * rnd(1, f / 5 - 1) : rnd(1, f - 1)); },
  () => { const [i, j] = any(far), f = per(KINDS[kind], i, j); return any([() => mkUnit(kind, i, j, rnd(2, 9), false, true), () => mkMixed(kind, i, j, rnd(1, 6), f == 100 ? rnd(2, 9) : f >= 100 ? 50 * rnd(1, f / 50 - 1) : rnd(1, f - 1), true)])(); }] });
const sum = (id, kind, pairs) => ({ id, make: (...a) => mkUnitSum(kind, ...a), levels: [
  () => { const [i, j, lo, hi] = any(pairs); return mkUnitSum(kind, i, j, rnd(2, 6), rnd(lo, hi)); },
  () => { const [i, j, lo, hi] = any(pairs); return mkUnitSum(kind, i, j, rnd(2, 6), rnd(lo, hi), any(['+', '−']), true); },
  () => { const [i, j, lo, hi] = any(pairs), f = per(KINDS[kind], i, j); return mkUnitSum(kind, i, j, rnd(2, 6), pick(() => rnd(lo, hi), b => b % f), '−', true, true); }] });

export const length = unit('length', 'length', [[2, 4], [2, 3], [4, 5], [3, 4]], [[2, 4], [4, 5]], [[1, 2], [0, 1], [2, 4]]);
export const lensum = sum('lensum', 'length', [[2, 4, 15, 95], [4, 5, 2, 9], [2, 3, 2, 9]]);
export const volume = unit('volume', 'volume', [[0, 1], [1, 2], [2, 3], [0, 2]], [[0, 1], [0, 2]], [[0, 3], [0, 2], [1, 3]]);
export const volsum = sum('volsum', 'volume', [[0, 1, 2, 9], [0, 2, 15, 95], [1, 2, 2, 9]]);
export const weight = unit('weight', 'weight', [[1, 3], [1, 2], [2, 3]], [[1, 3], [1, 2]], [[0, 1], [1, 3], [2, 3]]);
const scales = sum('wsum', 'weight', [[1, 3, 150, 950], [1, 2, 2, 9], [2, 3, 20, 95]]);
export const wsum = { ...scales, levels: [scales.levels[0], scales.levels[1], () => rnd(0, 1) ? scales.levels[2]() : mkBalance(rnd(1, 3), 50 * rnd(3, 17))] };
