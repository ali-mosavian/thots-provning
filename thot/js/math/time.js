// Våning 3 · Tid: the clock face, the day of 24 hours, time between two moments, and the units of time.
import { cap, rnd, any, pick, quiz } from './core.js';

const HOURS = ['tolv', 'ett', 'två', 'tre', 'fyra', 'fem', 'sex', 'sju', 'åtta', 'nio', 'tio', 'elva'];
const PAST = { 0: '', 5: 'fem över ', 10: 'tio över ', 15: 'kvart över ', 20: 'tjugo över ', 25: 'fem i halv ', 30: 'halv ', 35: 'fem över halv ', 40: 'tjugo i ', 45: 'kvart i ', 50: 'tio i ', 55: 'fem i ' };
// How a time is said: from 25 past, the hour named is the one that is coming.
export const said = (h, m) => PAST[m] + HOURS[(h + (m >= 25)) % 12];
const mm = m => String(m).padStart(2, '0'), hm = (h, m) => `${h}.${mm(m)}`;
const next = h => h % 12 + 1;

// Kan du klockan: the short hand gives the hour it has passed, the long one five minutes for every number.
export function mkClock(h, m) {
  const at = m / 5 || 12;
  return quiz({ text: 'Soluret', story: 'Vad är klockan? Skriv tiden med siffror.', lines: [{ pic: { kind: 'clock', h, m } }], ans: h, result: `Klockan är ${hm(h, m)}, ${said(h, m)}`, fields: [
    { before: 'Klockan är', v: h, say: `Den korta visaren visar timmen. Den ${m ? `har passerat ${h} men inte nått ${next(h)}` : `pekar rakt på ${h}`}. Timmen är ${h}.`,
      ask: 'Titta på den korta visaren. Vilken timme har den senast passerat?', hint: `Den korta visaren ${m ? `står mellan ${h} och ${next(h)}` : `pekar på ${h}`}. Timmen är ${h}.`,
      wrong: m >= 30 ? { [next(h)]: `Den korta visaren är på väg mot ${next(h)} men har inte kommit fram. Timmen är fortfarande ${h}.` } : {} },
    { before: '.', same: true, v: m, wide: 2, say: m ? `Den långa visaren visar minuterna. Den pekar på ${at}, och varje siffra är fem minuter: ${at} · 5 = ${m}. Klockan är ${hm(h, m)}.` : `Den långa visaren pekar rakt upp. Då är det noll minuter: klockan är ${hm(h, 0)}.`,
      ask: 'Nu den långa visaren. Varje siffra på urtavlan är fem minuter.', hint: m ? `Den pekar på ${at}: ${at} · 5 = ${m} minuter.` : 'Rakt upp är 00 minuter.',
      wrong: { [at]: `Visaren pekar på ${at}, men varje siffra är fem minuter: ${at} · 5 = ${m}.` } }] });
}
// From words to digits: "halv fyra" is half way to four.
export function mkSaid(h, m) {
  const name = cap(said(h, m));
  return quiz({ text: name, story: `Skriv tiden med siffror: ${said(h, m)}.`, ans: h, result: `${name} är ${hm(h, m)}`, fields: [
    { before: 'Klockan är', v: h, say: m >= 25 ? `${name} betyder att klockan är på väg mot ${HOURS[next(h) % 12]}. Timmen är fortfarande ${h}.` : `Timmen är ${h}.`,
      hint: m >= 25 ? `Klockan är på väg mot ${next(h)} men inte framme. Timmen är ${h}.` : `Timmen är ${h}.`,
      wrong: m >= 25 ? { [next(h)]: `${name} är på väg mot ${HOURS[next(h) % 12]}, men dit är det ${60 - m} minuter kvar. Timmen är fortfarande ${h}.` } : {} },
    { before: '.', same: true, v: m, wide: 2, say: `Minuterna är ${m}. Tiden skrivs ${hm(h, m)}.`, hint: m > 30 ? `Det är ${60 - m} minuter kvar till ${next(h)}: 60 − ${60 - m} = ${m}.` : `Minuterna är ${mm(m)}.` }] });
}
export const clock = { id: 'clock', make: mkClock, levels: [
  () => mkClock(rnd(1, 12), any([0, 30, 15, 45])),
  () => mkSaid(rnd(1, 11), any([30, 30, 45, 15])),
  () => rnd(0, 1) ? mkClock(rnd(1, 12), any([5, 10, 20, 25, 35, 40, 50, 55])) : mkSaid(rnd(1, 11), any([25, 35, 40, 50, 55, 20]))] };

// The 24-hour day: after noon the count goes on, so twelve is added, or taken away to get back.
const part = h => h < 18 ? 'eftermiddagen' : 'kvällen';
export function mkDay(h, m, back, bare, spoken) {
  const e = h - 12, pic = { kind: 'hops', marks: ['0.00', '12.00', hm(h, 0)], hops: ['12 timmar', `${e} timmar`] };
  const mins = { before: '.', same: true, v: m, wide: 2, say: `Minuterna är desamma: ${mm(m)}.`, hint: `Minuterna ändras inte: ${mm(m)}.` };
  if (back) return quiz({ text: hm(h, m), story: `En digital klocka visar ${hm(h, m)}. Hur mycket är klockan på ${part(h)}?`, ans: e, result: `${hm(h, m)} är ${hm(e, m)} på ${part(h)}`, pic, fields: [
    { before: bare ? 'Klockan är' : `${h} − 12 =`, v: e, say: `Dygnet har 24 timmar. Efter klockan 12 på dagen räknar den digitala klockan vidare. Jag tar bort de tolv första timmarna: ${h} − 12 = ${e}.`,
      ask: 'Ta bort de tolv timmarna före middag.', hint: `${h} − 12 = ${e}.`, wrong: { [h - 10]: `${h} − 10 är ${h - 10}, men ett halvt dygn är 12 timmar: ${h} − 12 = ${e}.` } }, mins] });
  const now = spoken ? said(e, m) : hm(e, m);
  return quiz({ text: `${cap(now)} på ${part(h)}`, story: `Klockan är ${now} på ${part(h)}. Vad visar en digital klocka?`, ans: h, result: `${cap(now)} på ${part(h)} är ${hm(h, m)}`, pic, fields: [
    { before: bare ? 'Den visar' : `${e} + 12 =`, v: h, say: `Dygnet har 24 timmar. Efter klockan 12 på dagen räknar den digitala klockan vidare: 13, 14, 15. Jag lägger till de tolv timmarna före middag: ${e} + 12 = ${h}.`,
      ask: 'Lägg till de tolv timmarna före middag.', hint: `${e} + 12 = ${h}.` }, mins] });
}
export const day24 = { id: 'day24', make: mkDay, levels: [
  () => mkDay(rnd(13, 21), any([0, 0, 30])),
  () => mkDay(rnd(13, 21), any([0, 15, 30, 45]), rnd(0, 1), true),
  () => mkDay(rnd(13, 22), any([10, 15, 20, 30, 45, 50]), false, true, true)] };

// Räkna med tid: leap to the next whole hour first, then the rest. An hour has 60 minutes, so time is never counted as tens.
const STORIES = [(a, b) => `Arbetet i stenbrottet börjar ${a} och slutar ${b}. Hur länge pågår det?`, (a, b) => `Båten lägger ut ${a} och är framme ${b}. Hur lång tid tar färden?`, (a, b) => `Skrivaren börjar rista ${a} och är klar ${b}. Hur lång tid tar det?`];
export function mkGap(h1, m1, h2, m2, bare) {
  const up = h1 + 1, a = 60 - m1, rest = h2 * 60 + m2 - up * 60, rh = Math.floor(rest / 60), rm = rest % 60, th = Math.floor((a + rest) / 60), tm = (a + rest) % 60;
  const t1 = hm(h1, m1), t2 = hm(h2, m2), mid = hm(up, 0), tens = (100 + m2 - m1) % 100;
  const sum = `${a} min + ${rh} h ${rm} min = ${th} h ${tm} min.` + (a + rm >= 60 ? ` ${a} + ${rm} = ${a + rm} minuter, och det är 1 h ${a + rm - 60} min.` : '');
  return quiz({ text: `${t1} till ${t2}`, story: any(STORIES)(t1, t2), ans: th, result: `Från ${t1} till ${t2} är det ${th} h ${tm} min`,
    pic: { kind: 'hops', marks: [t1, mid, t2], hops: [`${a} min`, `${rh} h ${rm} min`] }, fields: [
      !bare && { before: `Till ${mid}:`, after: 'min', v: a, say: `Jag hoppar först till nästa hela timme. Från ${t1} till ${mid} är det ${a} minuter.`, ask: `Hoppa till nästa hela timme. Hur många minuter är det från ${t1} till ${mid}?`,
        hint: `${m1} + ${a} = 60.`, wrong: { [100 - m1]: `En timme har 60 minuter, inte 100. ${m1} + ${a} = 60.` } },
      !bare && { before: `Till ${t2}:`, after: 'h', v: rh, say: `Sedan från ${mid} till ${t2}: ${rh} h ${rm} min.`, ask: `Hur många hela timmar är det från ${mid} till ${t2}?`, hint: `Från ${mid} till ${t2} är det ${rh} h ${rm} min.` },
      !bare && { same: true, after: 'min', v: rm, say: `Och ${rm} minuter.`, ask: 'Och hur många minuter till?', hint: `Från ${mid} till ${t2} är det ${rh} h ${rm} min.` },
      { before: bare ? 'Tiden är' : 'Tillsammans:', after: 'h', v: th, say: `Hoppen tillsammans: ${sum}`, ask: bare ? `Hoppa först till ${mid}, och sedan till ${t2}. Lägg ihop hoppen.` : `Lägg ihop hoppen: ${a} min och ${rh} h ${rm} min.`, hint: sum },
      { same: true, after: 'min', v: tm, say: `Och ${tm} minuter.`, ask: 'Och minuterna?', hint: sum,
        wrong: m2 < m1 ? { [tens]: `Du räknade som med vanliga tal. En timme har 60 minuter, inte 100: hoppa till ${mid} först.` } : {} }] });
}
// When it ends: whole hours first, then the minutes over the hour.
export function mkEnd(h1, m1, dh, dm) {
  const end = h1 * 60 + m1 + dh * 60 + dm, h2 = Math.floor(end / 60), m2 = end % 60, t1 = hm(h1, m1);
  const how = `${t1} och ${dh} h är ${hm(h1 + dh, m1)}. Sedan ${dm} minuter till` + (m1 + dm == 60 ? ', precis fram till nästa hela timme. ' : m1 + dm > 60 ? `: ${60 - m1} till ${hm(h2, 0)} och ${m2} efter. ` : '. ') + `Det blir ${hm(h2, m2)}.`;
  return quiz({ text: `${t1} och ${dh} h ${dm} min`, story: `Karavanen ger sig av ${t1}. Vägen tar ${dh} h ${dm} min. När är den framme?`, ans: h2, result: `Karavanen är framme ${hm(h2, m2)}`, fields: [
    { before: 'Klockan', v: h2, say: how, ask: 'Ta de hela timmarna först och minuterna sedan.', hint: how },
    { before: '.', same: true, v: m2, wide: 2, say: `Minuterna är ${mm(m2)}.`, hint: how, wrong: { [m1 + dm]: `En timme har bara 60 minuter. ${m1 + dm} minuter är 1 timme och ${m1 + dm - 60} minuter.` } }] });
}
const gap = bare => () => { const h1 = rnd(6, 10), m1 = any([10, 15, 20, 25, 35, 40, 45, 50]), h2 = h1 + rnd(2, 4); return mkGap(h1, m1, h2, any([5, 10, 15, 20, 30, 40, 45, 55]), bare); };
export const timediff = { id: 'timediff', make: mkGap, levels: [gap(), gap(true), () => mkEnd(rnd(6, 9), any([20, 30, 40, 45, 50]), rnd(1, 3), any([20, 30, 40, 45]))] };

// Enheter för tid, and how a date is written.
const UNITS = [['minut', 'minuter', 'sekunder', 60], ['timme', 'timmar', 'minuter', 60], ['dygn', 'dygn', 'timmar', 24], ['vecka', 'veckor', 'dygn', 7], ['år', 'år', 'månader', 12]];
export function mkUnits(u, k, bare) {
  const [one, many, small, per] = UNITS[u], v = k * per, a = one == 'år' || one == 'dygn' ? 'ett' : 'en';
  return quiz({ text: `${k} ${many}`, lines: bare ? [] : [`${k} ${many}`], ans: v, result: `${k} ${many} är ${v} ${small}`, fields: [
    !bare && { before: `1 ${one} =`, after: small, v: per, say: `På ${a} ${one} går det ${per} ${small}.`, ask: `Hur många ${small} går det på ${a} ${one}?`, hint: `På ${a} ${one} går det ${per} ${small}.` },
    { before: `${k} ${many} =`, after: small, v, say: `Då är ${k} ${many} ${k} gånger så mycket: ${k} · ${per} = ${v} ${small}.`, ask: `På ${a} ${one} går det ${per} ${small}. Hur många är det på ${k}?`, hint: `${k} · ${per} = ${v}.`,
      wrong: per == 60 ? { [k * 100]: `På ${a} ${one} går det 60 ${small}, inte 100: ${k} · 60 = ${v}.` } : {} }] });
}
// The other way: how many whole ones fit, and what is left over. This is division with a remainder.
export function mkWhole(u, total) {
  const [one, many, small, per] = UNITS[u], q = Math.floor(total / per), r = total % per, a = one == 'år' || one == 'dygn' ? 'ett' : 'en';
  const how = `På ${a} ${one} går det ${per} ${small}. ${q} · ${per} = ${q * per}, och ${total} − ${q * per} = ${r} blir över.`;
  return quiz({ text: `${total} ${small}`, ans: q, result: `${total} ${small} är ${q} ${q == 1 ? one : many} och ${r} ${small}`, fields: [
    { before: `${total} ${small} =`, after: q == 1 ? one : many, v: q, say: how, ask: `Hur många hela ${many} ryms i ${total} ${small}?`, hint: how,
      wrong: per == 60 ? { [Math.floor(total / 100)]: `På ${a} ${one} går det 60 ${small}, inte 100. ${how}` } : {} },
    { before: 'och', same: true, after: small, v: r, say: `${r} ${small} blir över.`, ask: `Hur många ${small} blir över?`, hint: how }] });
}
const MONTHS = ['januari', 'februari', 'mars', 'april', 'maj', 'juni', 'juli', 'augusti', 'september', 'oktober', 'november', 'december'];
export function mkDate(d, mo, y) {
  const order = 'Ett datum skrivs från det största till det minsta: år, månad, dag.';
  return quiz({ text: `Den ${d} ${MONTHS[mo - 1]} ${y}`, story: `Skriv datumet med siffror: den ${d} ${MONTHS[mo - 1]} ${y}.`, ans: y, result: `Den ${d} ${MONTHS[mo - 1]} ${y} skrivs ${y}-${mm(mo)}-${mm(d)}`, fields: [
    { v: y, say: `${order} Året är ${y}.`, hint: `${order} Året är ${y}.` },
    { before: '-', same: true, v: mo, wide: 2, say: `${cap(MONTHS[mo - 1])} är årets månad nummer ${mo}.`, hint: `${cap(MONTHS[mo - 1])} är månad nummer ${mo}. Skriv ${mm(mo)}.`, wrong: d != mo ? { [d]: `Månaden står före dagen. ${cap(MONTHS[mo - 1])} är månad nummer ${mo}.` } : {} },
    { before: '-', same: true, v: d, wide: 2, say: `Sist dagen: ${mm(d)}.`, hint: `Dagen är ${d}. Skriv ${mm(d)}.` }] });
}
export const timeunits = { id: 'timeunits', make: mkUnits, levels: [
  () => mkUnits(rnd(0, 4), rnd(2, 5)),
  () => { const u = rnd(1, 3), per = UNITS[u][3]; return mkWhole(u, per * rnd(1, 3) + (u == 1 ? 5 * rnd(1, 11) : rnd(1, per - 1))); },
  () => rnd(0, 1) ? mkDate(rnd(1, 28), rnd(1, 12), rnd(2019, 2026)) : mkUnits(rnd(0, 4), rnd(3, 9), true)] };
