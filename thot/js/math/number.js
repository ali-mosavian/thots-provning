// Våning 1 · Taluppfattning och huvudräkning: what a digit is worth, the number line, sums and differences in the head,
// and the table read both ways.
import { PLACE, cap, rnd, any, digs, pick, quiz, sp } from './core.js';
import { mkEq } from './eq.js';
import { fact, keyOf } from './table.js';

// Siffrors värde: the place decides what a digit is worth.
export function mkValue(n, p) {
  const d = digs(n).reverse()[p], v = d * 10 ** p;
  return quiz({ text: `Siffran ${d} i ${sp(n)}`, story: `Vilket värde har siffran ${d} i talet ${sp(n)}?`, ans: v, result: `Siffran ${d} är värd ${sp(v)}`,
    pic: { kind: 'places', n, at: p },
    fields: [{ before: 'Värdet är', v, say: `Siffran ${d} står på ${PLACE[p]}ens plats. Där är den värd ${sp(v)}.`,
      ask: `På vilken plats står ${d}? Skriv vad den är värd där.`, hint: `${d} står på ${PLACE[p]}ens plats. ${d} ${PLACE[p]} är ${sp(v)}.` }] });
}

const ONES = ['', 'ett', 'två', 'tre', 'fyra', 'fem', 'sex', 'sju', 'åtta', 'nio', 'tio', 'elva', 'tolv', 'tretton', 'fjorton', 'femton', 'sexton', 'sjutton', 'arton', 'nitton'];
const TENS = ['', '', 'tjugo', 'trettio', 'fyrtio', 'femtio', 'sextio', 'sjuttio', 'åttio', 'nittio'];
// A number below ten thousand in words, a word for each place: tretusen fyrahundra sjuttiotvå.
export const words = n => [n >= 1000 && ONES[Math.floor(n / 1000)].replace('tt', 't') + 'tusen', n % 1000 >= 100 && ONES[Math.floor(n / 100) % 10] + 'hundra',
  n % 100 < 20 ? ONES[n % 100] : TENS[Math.floor(n / 10) % 10] + ONES[n % 10]].filter(Boolean).join(' ');

// Skriv med siffror: a place with nothing in it still needs its zero.
export function mkWrite(n) {
  const D = digs(n), empty = D.map((d, i) => d ? null : PLACE[D.length - 1 - i]).filter(Boolean);
  const how = empty.length ? `Det finns inga ${empty.join(' och inga ')}. Platsen får inte stå tom: där skriver jag 0.` : 'Varje talsort får sin egen plats.';
  return quiz({ text: 'Skriv med siffror', story: `Skriv talet med siffror: ${words(n)}.`, ans: n, result: `${cap(words(n))} skrivs ${sp(n)}`,
    fields: [{ v: n, say: `${how} Talet är ${sp(n)}.`, ask: 'Ta en talsort i taget och börja med den största.', hint: `${how} Talet är ${sp(n)}.` }] });
}

// Thots tecken: the scribes had no zero, because their signs carry their own worth wherever they stand.
export function mkSigns(n) {
  const [e, t, h, k] = [...digs(n).reverse(), 0, 0, 0], said = [[k, 'lotus'], [h, 'replindor'], [t, 'bågar'], [e, 'streck']].filter(x => x[0]).map(x => x.join(' ')).join(', ');
  return quiz({ text: 'Thots tecken', story: 'Vilket tal står här med Thots tecken? Ett streck är 1, en båge 10, en replinda 100 och en lotus 1 000.',
    lines: [{ pic: { kind: 'signs', n } }], ans: n, result: `Tecknen säger ${sp(n)}`,
    fields: [{ before: 'Talet är', v: n, say: `Jag räknar varje tecken för sig: ${said}. Talet är ${sp(n)}.`, ask: 'Räkna tecknen av varje slag. Finns det inga av ett slag skriver du 0 på den platsen.', hint: `${cap(said)}. Talet är ${sp(n)}.` }] });
}

const distinct = lo => pick(() => rnd(lo, lo * 10 - 1), n => new Set(digs(n)).size == digs(n).length && !digs(n).includes(0));
export const place = { id: 'place', make: mkValue, levels: [
  () => mkValue(distinct(100), rnd(1, 2)),
  () => mkWrite(pick(() => rnd(1001, 9899), n => digs(n).includes(0) && n % 100 != 0)),
  () => mkSigns(pick(() => rnd(102, 6666), n => digs(n).every(d => d < 7) && digs(n).includes(0)))] };

// Mätrepet: find the size of a step before reading the arrow.
export function mkLine(from, step, n, at, bare) {
  const to = from + n * step, v = from + at * step;
  return quiz({ text: 'Mätrepet', story: 'Vilket tal pekar pilen på?', lines: [{ pic: { kind: 'rope', from, step, n, at } }], ans: v, result: `Pilen pekar på ${sp(v)}`,
    fields: [
      !bare && { before: 'Ett steg är', v: step, say: `Jag tar reda på stegets storlek först. Från ${sp(from)} till ${sp(to)} är det ${sp(to - from)}, delat i ${n} steg: ett steg är ${sp(step)}.`,
        ask: `Från ${sp(from)} till ${sp(to)} är det ${sp(to - from)}, delat i ${n} lika steg. Hur stort är ett steg?`, hint: `${sp(to - from)} / ${n} = ${sp(step)}.`,
        wrong: { 1: 'Titta på talen vid repets ändar. Här är ett steg mer än 1.' } },
      { before: 'Pilen pekar på', v, say: `Pilen står ${at} steg från ${sp(from)}: ${sp(from)} + ${at} · ${sp(step)} = ${sp(v)}.`,
        ask: bare ? `Ta reda på stegets storlek först: från ${sp(from)} till ${sp(to)} är det ${n} steg.` : `Pilen står ${at} steg från ${sp(from)}. Vilket tal är det?`,
        hint: `Ett steg är ${sp(step)}. ${sp(from)} + ${at} · ${sp(step)} = ${sp(v)}.`, wrong: { [from + at]: `Du räknade varje steg som 1. Här är ett steg ${sp(step)}: ${sp(from)} + ${at} · ${sp(step)}.` } }] });
}
const rope = (steps, bare) => () => { const step = any(steps), n = any([4, 5, 10]); return mkLine(step * n * rnd(0, 4), step, n, rnd(1, n - 1), bare); };
export const line = { id: 'line', make: mkLine, levels: [rope([2, 5, 10]), rope([20, 25, 50], true), rope([100, 200, 250, 500], true)] };

// Huvudräkning, addition: each kind of number on its own, then the parts together.
export function mkHeadAdd(a, b, bare) {
  const ta = a - a % 10, tb = b - b % 10, oa = a % 10, ob = b % 10, t = ta + tb, o = oa + ob, sum = a + b;
  const all = `${ta} + ${tb} = ${t} och ${oa} + ${ob} = ${o}. Tillsammans ${sum}.`;
  return quiz({ text: `${a} + ${b}`, lines: [`${a} + ${b}`], ans: sum, fields: [
    !bare && { before: `${ta} + ${tb} =`, v: t, say: `Jag tar talsorterna var för sig. Tiotalen först: ${ta} + ${tb} = ${t}.`, ask: `Ta tiotalen först: ${ta} + ${tb}.`, hint: `${ta} + ${tb} = ${t}.` },
    !bare && { before: `${oa} + ${ob} =`, v: o, say: `Sedan entalen: ${oa} + ${ob} = ${o}.`, ask: `Nu entalen: ${oa} + ${ob}.`, hint: `${oa} + ${ob} = ${o}.` },
    { before: bare ? '=' : `${t} + ${o} =`, same: bare, v: sum, say: `Till sist lägger jag ihop delarna: ${t} + ${o} = ${sum}.`,
      ask: bare ? 'Räkna i huvudet: tiotalen för sig, entalen för sig, och lägg ihop delarna.' : `Lägg ihop delarna: ${t} + ${o}.`, hint: all,
      wrong: o > 9 ? { [sum - 10]: `Entalen blev ${o}. Det är ett tiotal till: ${t} + ${o} = ${sum}.` } : {} }] });
}
const over = (a, b) => a % 10 + b % 10 > 9;
export const headadd = { id: 'headadd', make: mkHeadAdd, levels: [
  () => pick(() => mkHeadAdd(rnd(13, 49), rnd(12, 39)), p => p.ans < 100),
  () => pick(() => [rnd(15, 68), rnd(14, 29)], ([a, b]) => over(a, b) && a + b < 100).reduce((a, b) => mkHeadAdd(a, b, true)),
  () => pick(() => [rnd(45, 89), rnd(36, 89)], ([a, b]) => over(a, b) && a + b > 100).reduce((a, b) => mkHeadAdd(a, b, true))] };

// Huvudräkning, subtraktion: count up from the smaller number, by way of the next ten.
export function mkHeadSub(a, b, bare) {
  const up = Math.ceil(b / 10) * 10, h1 = up - b, h2 = a - up, d = a - b;
  if (h1 < 1 || h2 < 1) return null;
  const swapped = Math.abs(Math.floor(a / 10) - Math.floor(b / 10)) * 10 + Math.abs(a % 10 - b % 10);
  return quiz({ text: `${a} − ${b}`, lines: [`${a} − ${b}`], ans: d, pic: { kind: 'hops', marks: [b, up, a], hops: [`+ ${h1}`, `+ ${h2}`] }, fields: [
    !bare && { before: `Från ${b} till ${up}:`, v: h1, say: `Jag räknar uppåt från ${b}. Först till närmaste tiotal: från ${b} till ${up} är det ${h1}.`, ask: `Räkna uppåt från ${b}. Hur långt är det till ${up}?`, hint: `${b} + ${h1} = ${up}.` },
    !bare && { before: `Från ${up} till ${a}:`, v: h2, say: `Sedan från ${up} till ${a}: det är ${h2}.`, ask: `Hur långt är det från ${up} till ${a}?`, hint: `${up} + ${h2} = ${a}.` },
    { before: bare ? '=' : `${h1} + ${h2} =`, same: bare, v: d, say: `Hoppen tillsammans: ${h1} + ${h2} = ${d}. Så ${a} − ${b} = ${d}.`,
      ask: bare ? `Räkna uppåt från ${b}: först till ${up}, sedan till ${a}.` : `Lägg ihop hoppen: ${h1} + ${h2}.`, hint: `Från ${b} till ${up} är det ${h1}, och från ${up} till ${a} är det ${h2}. ${h1} + ${h2} = ${d}.`,
      wrong: { [swapped]: `Du tog den minsta siffran från den största i varje talsort. Räkna uppåt i stället: från ${b} till ${up}, och sedan till ${a}.` } }] });
}
const borrow = (lo, hi, bare) => () => pick(() => { const a = rnd(lo, hi), b = rnd(13, Math.min(a - 11, 89)); return a % 10 < b % 10 && mkHeadSub(a, b, bare); });
export const headsub = { id: 'headsub', make: mkHeadSub, levels: [borrow(31, 96), borrow(31, 96, true), borrow(101, 186, true)] };

// Tabellen: a hard fact is worked out from an easier one, and the factors may change places.
export function mkTimes(a, b, bare) {
  const f = fact(keyOf(a, b)), v = a * b, turn = !bare && a != b;
  return quiz({ text: `${a} · ${b}`, lines: turn ? [] : [`${a} · ${b}`], ans: v, pic: f.pic, fields: [
    turn && { before: `${b} · ${a} =`, v, say: f.say, pic: f.pic, ask: `Börja med ${b} · ${a}.`, hint: f.say },
    { before: turn ? `${a} · ${b} =` : '=', same: !turn, v, say: turn ? `Faktorerna får byta plats: ${a} · ${b} är också ${v}.` : f.say,
      ask: turn ? `Faktorerna får byta plats. Vad är då ${a} · ${b}?` : `Vad är ${a} · ${b}?`, hint: f.say }] });
}
export const times = { id: 'times', make: mkTimes, levels: [
  () => pick(() => [rnd(6, 9), any([2, 3, 4, 5])]).reduce((a, b) => mkTimes(a, b)),
  () => mkTimes(rnd(6, 9), any([3, 4, 6]), true),
  () => pick(() => [rnd(6, 9), rnd(6, 9)]).reduce((a, b) => rnd(0, 1) ? mkTimes(a, b, true) : mkTimes(b, a, true))] };

// Division är multiplikation baklänges.
export function mkDivFact(n, q, bare) {
  const a = n * q;
  return quiz({ text: `${a} / ${n}`, lines: [`${a} / ${n}`], ans: q, pic: q ? { kind: 'grid', rows: n, cols: q } : null, fields: [
    !bare && { before: `${n} ·`, after: `= ${a}`, v: q, say: `Division är multiplikation baklänges. Jag frågar: ${n} gånger vad är ${a}? ${n} · ${q} = ${a}.`, ask: `Tänk baklänges: ${n} gånger vad är ${a}?`, hint: `${n} · ${q} = ${a}.` },
    { before: bare ? '=' : `${a} / ${n} =`, same: bare, v: q, say: `Då är ${a} / ${n} = ${q}.`, ask: bare ? `Tänk baklänges: ${n} gånger vad är ${a}?` : `Då vet du också vad ${a} / ${n} är.`,
      hint: `${n} · ${q} = ${a}, så ${a} / ${n} = ${q}.`, wrong: { [a - n]: `Du räknade ${a} − ${n}. Division frågar hur många gånger ${n} går i ${a}.` } }] });
}
export const divfact = { id: 'divfact', make: mkDivFact, levels: [
  () => mkDivFact(rnd(2, 5), rnd(2, 9)),
  () => mkDivFact(rnd(6, 9), rnd(3, 9), true),
  () => any([() => mkDivFact(rnd(6, 9), rnd(6, 9), true), () => mkDivFact(rnd(3, 9), 0, true), () => mkDivFact(1, rnd(4, 9), true), () => mkDivFact(rnd(4, 9), 1, true)])()] };

// Vågen: the same balance as on the floors above, with numbers small enough for the head.
export const eq1 = { id: 'eq1', make: mkEq, levels: [
  () => pick(() => { const a = rnd(3, 9), b = rnd(3, 9); return rnd(0, 1) ? mkEq('add', a, a + b) : mkEq('sub', a, b); }),
  () => pick(() => { const a = rnd(2, 9), b = rnd(2, 9); return rnd(0, 1) ? mkEq('mul', a, a * b) : mkEq('div', a, b); })] };
