// Våning 4 · Numerisk räkning: times and divided by ten, hundred, thousand; numbers ending in zeros; rounding; estimates; shares.
import { cap, rnd, any, pick, input, problem, quiz, sp } from './core.js';
import { mkEq } from './eq.js';
import { mkAdd } from './add.js';
import { mkSub } from './sub.js';

const zeros = k => String(k).length - 1, places = z => z == 1 ? 'plats' : 'platser', noll = z => `${z} ${z == 1 ? 'nolla' : 'nollor'}`;

// Multiplikation och division med 10, 100 och 1 000: the digits move, they do not change.
export function mkShift(a, k, op = '·', bare) {
  const z = zeros(k), r = op == '·' ? a * k : a / k, way = op == '·' ? 'vänster' : 'höger';
  const moved = op == '·' ? `De tomma platserna fylls med nollor: ${sp(r)}.` : `Nollorna som hamnar efter entalen faller bort: ${sp(r)}.`;
  return quiz({ text: `${sp(a)} ${op} ${sp(k)}`, lines: [`${sp(a)} ${op} ${sp(k)}`], ans: r, pic: { kind: 'places', n: a, to: r }, fields: [
    !bare && { before: 'Siffrorna flyttar', after: places(z), v: z, say: `${op == '·' ? 'Gånger' : 'Delat med'} ${sp(k)} gör varje siffra ${sp(k)} gånger ${op == '·' ? 'mer' : 'mindre'} värd. Siffrorna flyttar ${z} ${places(z)} åt ${way}.`,
      ask: `${sp(k)} har ${noll(z)}. Hur många platser flyttar siffrorna?`, hint: `${sp(k)} har ${noll(z)}. Siffrorna flyttar ${z} ${places(z)}.` },
    { before: '=', same: bare, v: r, say: moved, ask: `Flytta varje siffra ${z} ${places(z)} åt ${way}.`, hint: `Siffrorna flyttar ${z} ${places(z)} åt ${way}. ${moved}` }] });
}
// The factor that is missing: count how far the digits have moved.
export function mkShiftBy(a, k) {
  const z = zeros(k);
  return quiz({ text: `${sp(a)} · ? = ${sp(a * k)}`, ans: k, result: `${sp(a)} · ${sp(k)} = ${sp(a * k)}`, fields: [
    { before: `${sp(a)} ·`, after: `= ${sp(a * k)}`, v: k, say: `Siffrorna har flyttat ${z} ${places(z)} åt vänster. Då är talet multiplicerat med ${sp(k)}.`, ask: 'Hur många platser har siffrorna flyttat?',
      hint: `Siffrorna har flyttat ${z} ${places(z)}. Det är gånger ${sp(k)}.` }] });
}
const plain = (lo, hi) => pick(() => rnd(lo, hi), n => n % 10);
export const shift = { id: 'shift', make: mkShift, levels: [
  () => mkShift(plain(12, 98), any([10, 100])),
  () => { const k = any([10, 100, 1000]), a = plain(3, 480); return rnd(0, 1) ? mkShift(a, k, '·', true) : mkShift(a * k, k, '/', true); },
  () => rnd(0, 1) ? mkShiftBy(plain(12, 98), any([10, 100, 1000])) : mkShift(plain(12, 98) * 1000, any([10, 100]), '/', true)] };

// Tal som slutar på noll: work without the zeros, then put them back.
export function mkZeros(a, b, bare) {
  const i = String(a).match(/0*$/)[0].length, j = String(b).match(/0*$/)[0].length, x = a / 10 ** i, y = b / 10 ** j, z = i + j;
  const from = [[i, a], [j, b]].filter(q => q[0]).map(([n, v]) => `${n} från ${sp(v)}`).join(' och ');
  return quiz({ text: `${sp(a)} · ${sp(b)}`, lines: [`${sp(a)} · ${sp(b)}`], ans: a * b, fields: [
    !bare && { before: `${x} · ${y} =`, v: x * y, say: `Jag räknar utan nollorna först: ${x} · ${y} = ${x * y}.`, ask: `Räkna utan nollorna först: ${x} · ${y}.`, hint: `${x} · ${y} = ${x * y}.` },
    !bare && { before: 'Nollor att sätta tillbaka:', v: z, say: `Sedan sätter jag tillbaka nollorna: ${from}. Det är ${noll(z)}.`, ask: 'Hur många nollor tog du bort ur de två talen?', hint: `${cap(from)}: ${noll(z)}.` },
    { before: '=', same: bare, v: a * b, say: `${x * y} och ${noll(z)} efter: ${sp(a * b)}.`, ask: bare ? `Räkna ${x} · ${y} först och sätt sedan tillbaka nollorna.` : `Skriv ${x * y} och sätt ${noll(z)} efter.`,
      hint: `${x} · ${y} = ${x * y}. ` + (x * y % 10 ? '' : `Nollan i ${x * y} hör till svaret. `) + `Sätt ${noll(z)} efter: ${sp(a * b)}.` }] });
}
// Division: the same number of zeros taken from both.
export function mkZeroDiv(q, y, i, j) {
  const a = q * y * 10 ** (i + j), b = y * 10 ** j, how = `Jag tar bort ${noll(j)} ur båda talen. Då står det ${sp(a / 10 ** j)} / ${y}, och det är ${sp(a / b)}.`;
  return quiz({ text: `${sp(a)} / ${sp(b)}`, lines: [`${sp(a)} / ${sp(b)}`], ans: a / b, fields: [{ before: '=', same: true, v: a / b, say: how, ask: `Ta bort ${noll(j)} ur båda talen och räkna sedan.`, hint: how }] });
}
const tens = (x, i) => x * 10 ** i;
export const zerosM = { id: 'zeros', make: mkZeros, levels: [
  () => pick(() => [tens(rnd(2, 9), rnd(0, 2)), tens(rnd(2, 9), rnd(0, 2))], ([a, b]) => a * b % 10 == 0 && a * b < 1e5 && !/[05]/.test(String(a)[0] + String(b)[0])).reduce((a, b) => mkZeros(a, b)),
  () => pick(() => [tens(any([2, 4, 5, 6, 8]), rnd(1, 2)), tens(any([5, 5, 4, 6]), rnd(0, 2))], ([a, b]) => a * b < 1e6).reduce((a, b) => mkZeros(a, b, true)),
  () => mkZeroDiv(rnd(2, 9), rnd(2, 9), rnd(0, 1), rnd(1, 2))] };

// Avrundning: the digit after the place decides. Five or more goes up.
const NAME = { 10: 'tiotal', 100: 'hundratal', 1000: 'tusental' };
const round = (n, to) => Math.round(n / to) * to;
export function mkRound(n, to, bare) {
  const lo = Math.floor(n / to) * to, hi = lo + to, d = Math.floor(n % to / (to / 10)), up = d >= 5, r = up ? hi : lo, name = NAME[to];
  const why = `Siffran efter ${name}en är ${d}. ` + (up ? `Fem eller mer avrundas uppåt: ${sp(r)}.` : `Mindre än fem avrundas nedåt: ${sp(r)}.`);
  return quiz({ text: `${sp(n)} till närmaste ${name}`, story: `Avrunda ${sp(n)} till närmaste ${name}.`, lines: bare ? [] : [{ pic: { kind: 'rope', from: lo, step: to / 10, n: 10, at: (n - lo) / (to / 10) } }], ans: r,
    result: `${sp(n)} avrundas till ${sp(r)}`, fields: [
      !bare && { before: `Siffran efter ${name}en:`, v: d, say: `${sp(n)} ligger mellan ${sp(lo)} och ${sp(hi)}. Vilken knut är närmast? Jag tittar på siffran efter ${name}en: ${d}.`, ask: `Vilken siffra står efter ${name}en i ${sp(n)}?`, hint: `Siffran efter ${name}en är ${d}.` },
      { before: 'Avrundat:', v: r, say: why, ask: bare ? `${sp(n)} ligger mellan ${sp(lo)} och ${sp(hi)}. Titta på siffran efter ${name}en.` : `${d} är ${up ? 'fem eller mer' : 'mindre än fem'}. Åt vilket håll avrundar du?`, hint: why, wrong: { [up ? lo : hi]: why } }] });
}
export const roundM = { id: 'round', make: mkRound, levels: [
  () => mkRound(pick(() => rnd(21, 489), n => n % 10), 10),
  () => { const to = any([10, 100]); return mkRound(pick(() => rnd(to * 11, to * 98), n => n % to), to, true); },
  () => { const to = any([100, 1000]); return mkRound(pick(() => rnd(to * 2, to * 9) + any([to / 2, rnd(to * .5, to - 1), rnd(1, to - 1)]), n => n % (to / 10)), to, true); }] };

// Överslagsräkning: round first, then count in the head. `exact` makes the task go on to the exact sum.
export function mkEstimate(a, b, op, to, exact) {
  const ra = round(a, to), rb = round(b, to), est = op == '+' ? ra + rb : ra - rb, real = op == '+' ? a + b : a - b, name = NAME[to];
  const p = quiz({ text: `${sp(a)} ${op} ${sp(b)}`, story: `Gör ett överslag: ungefär hur mycket är ${sp(a)} ${op} ${sp(b)}? Avrunda till ${name} först.`, ans: est, result: `${sp(a)} ${op} ${sp(b)} är ungefär ${sp(est)}`, fields: [
    { v: ra, say: `Jag avrundar först. ${sp(a)} är ungefär ${sp(ra)}.`, ask: `Avrunda ${sp(a)} till närmaste ${name}.`, hint: `${sp(a)} är ungefär ${sp(ra)}.` },
    { before: op, same: true, v: rb, say: `Och ${sp(b)} är ungefär ${sp(rb)}.`, ask: `Avrunda ${sp(b)} till närmaste ${name}.`, hint: `${sp(b)} är ungefär ${sp(rb)}.` },
    { before: '=', v: est, say: `Nu går det i huvudet: ${sp(ra)} ${op} ${sp(rb)} = ${sp(est)}. Det exakta svaret ligger nära.`, ask: `Räkna i huvudet: ${sp(ra)} ${op} ${sp(rb)}.`, hint: `${sp(ra)} ${op} ${sp(rb)} = ${sp(est)}.`,
      wrong: { [round(real, to)]: 'Du räknade exakt först och avrundade svaret. Avrunda talen först, då går det i huvudet.' } }] });
  return exact ? Object.assign(p, { then: () => op == '+' ? mkAdd(a, b) : mkSub(a, b), thenSay: `Räkna nu exakt. Svaret ska hamna nära ${sp(est)}.` }) : p;
}
// Kan det stämma: an estimate is enough to see that an answer is far off.
export function mkCheck(a, b, off) {
  const est = round(a, 100) + round(b, 100), claim = a + b + off, ok = !off;
  return quiz({ text: `${sp(a)} + ${sp(b)} = ${sp(claim)}`, story: `En skrivare har räknat ${sp(a)} + ${sp(b)} = ${sp(claim)}. Gör ett överslag med hundratal. Kan svaret stämma?`, ans: est,
    result: ok ? `${sp(claim)} ligger nära ${sp(est)}. Det kan stämma` : `${sp(claim)} ligger långt från ${sp(est)}. Det stämmer inte`, fields: [
      { before: 'Överslag:', v: est, say: `Jag avrundar och räknar i huvudet: ${sp(round(a, 100))} + ${sp(round(b, 100))} = ${sp(est)}.`, ask: 'Avrunda båda talen till hundratal och lägg ihop dem.', hint: `${sp(round(a, 100))} + ${sp(round(b, 100))} = ${sp(est)}.` },
      { before: '1: ja  2: nej  Svar:', v: ok ? 1 : 2, say: ok ? `${sp(claim)} ligger nära ${sp(est)}. Det kan stämma.` : `${sp(claim)} ligger långt från ${sp(est)}. Något har gått fel.`,
        ask: `Ligger ${sp(claim)} nära ${sp(est)}? Skriv 1 för ja och 2 för nej.`, hint: ok ? `${sp(claim)} ligger nära ${sp(est)}. Skriv 1.` : `${sp(claim)} ligger långt från ${sp(est)}. Skriv 2.` }] });
}
const pair = to => pick(() => [rnd(to * 2, to * 9), rnd(to + 5, to * 6)], ([a, b]) => a > b + to && [a, b].every(n => n % to > to / 10 && Math.abs(n % to - to / 2) > to / 20));
export const estimate = { id: 'estimate', make: mkEstimate, levels: [
  () => mkEstimate(...pair(100), '+', 100),
  () => { const to = any([100, 1000]); return mkEstimate(...pair(to), any(['+', '−']), to); },
  () => mkCheck(...pair(100), any([0, 0, 1000, -300, 400])),
  () => mkEstimate(...pair(100), any(['+', '−']), 100, true)] };

// Andel: a share is so many of the equal parts of a whole.
export function mkShare(n, k, rest) {
  const want = rest ? n - k : k, kind = rest ? 'ofärgade' : 'färgade';
  const p = problem({ text: 'Brödets delar', ans: want, result: `Andelen är ${want} av ${n}`,
    layout: { kind: 'inline', own: true, story: `Brödet är skuret i lika stora delar. Hur stor andel är ${rest ? 'inte ' : ''}färgad?`, parts: [{ pic: { kind: 'bread', n, k } }, '\n', 'Andelen är', { frac: [[input('t', 0)], [input('n', 1)]] }] },
    steps: [
      { col: 1, say: `Jag räknar alla delarna först. Brödet har ${n} lika stora delar. Det talet står under strecket och kallas nämnare.`,
        cells: [{ id: 'n', v: n, col: 1, ask: 'Hur många lika stora delar är brödet skuret i? Skriv talet under strecket.', hint: `Brödet har ${n} delar. Skriv ${n} under strecket.` }] },
      { col: 0, say: `${want} av delarna är ${kind}. Det talet står över strecket och kallas täljare. Andelen är ${want} av ${n}.`,
        cells: [{ id: 't', v: want, col: 0, ask: `Hur många av delarna är ${kind}? Skriv talet över strecket.`, hint: `${want} delar är ${kind}. Skriv ${want} över strecket.` }] }] });
  p.diagnose = vals => +vals.n == n - want && +vals.t == want ? `Under strecket står alla delarna, inte bara de andra: ${n}.` : rest && +vals.t == k ? 'Frågan gäller delarna som inte är färgade.' : null;
  return p;
}
const NTH = { 2: 'hälften', 3: 'en tredjedel', 4: 'en fjärdedel', 5: 'en femtedel', 6: 'en sjättedel', 8: 'en åttondel', 10: 'en tiondel' };
// A share of a number of things: split in equal parts and take one.
export function mkPart(n, each) {
  const all = n * each, how = `${cap(NTH[n])} betyder att dela i ${n} lika delar och ta en av dem: ${all} / ${n} = ${each}.`;
  return quiz({ text: `${cap(NTH[n])} av ${all}`, story: `I förrådet ligger ${all} bröd. Skrivaren får ${NTH[n]} av dem. Hur många bröd får skrivaren?`, ans: each, result: `${cap(NTH[n])} av ${all} är ${each}`,
    fields: [{ before: `${all} / ${n} =`, v: each, say: how, ask: `${cap(NTH[n])}: i hur många lika delar ska ${all} delas?`, hint: how }] });
}
export const share = { id: 'share', make: mkShare, levels: [
  () => { const n = rnd(3, 8); return mkShare(n, rnd(1, n - 1)); },
  () => { const n = rnd(4, 9); return mkShare(n, pick(() => rnd(1, n - 1), k => 2 * k != n), true); },
  () => mkPart(any([2, 3, 4, 5, 6, 8, 10]), rnd(2, 9))] };

// Vågen with the large round numbers of this floor.
export const eq4 = { id: 'eq4', make: mkEq, levels: [
  () => pick(() => { const a = 50 * rnd(2, 18), b = 50 * rnd(3, 30); return rnd(0, 1) ? mkEq('add', a, a + b) : mkEq('sub', a, b); }),
  () => pick(() => { const a = any([10, 20, 30, 40, 50, 100]), x = any([3, 4, 6, 7, 8, 12, 20, 30, 45]); return rnd(0, 1) ? mkEq('mul', a, a * x) : mkEq('div', a, x); })] };
