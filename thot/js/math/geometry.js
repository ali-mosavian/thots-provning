// Våning 5 · Geometri: measuring a stretch, the figures and what they have, the way round a field and the tiles that cover it.
import { rnd, any, pick, quiz } from './core.js';

// Hur långa är sträckorna: whole centimetres first, then the small marks after the last one. Both ends are given in millimetres.
export function mkRuler(from, to) {
  const len = to - from, cm = Math.floor(len / 10), mm = len % 10, a = from / 10, b = Math.floor(to / 10);
  const whole = from ? `Sträckan börjar vid ${a}, inte vid 0. Från ${a} till ${b} är det ${cm} hela centimeter.` : mm ? `Sträckan börjar vid 0 och slutar mellan ${cm} och ${cm + 1}. Det är ${cm} hela centimeter.` : `Sträckan börjar vid 0 och slutar vid ${cm}. Den är ${cm} cm.`;
  return quiz({ text: 'Mätstaven', story: from ? 'Hur lång är sträckan? Se efter var den börjar.' : 'Hur lång är sträckan?', lines: [{ pic: { kind: 'ruler', from, to } }], ans: cm, result: `Sträckan är ${cm} cm` + (mm ? ` ${mm} mm` : ''), fields: [
    { before: 'Sträckan är', after: 'cm', v: cm, say: whole, ask: from ? 'Var börjar sträckan, och var slutar den? Räkna de hela centimetrarna mellan.' : 'Hur många hela centimeter är sträckan?', hint: whole,
      wrong: from ? { [b]: whole } : {} },
    mm && { same: true, after: 'mm', v: mm, say: `Efter det räknar jag de små mellanrummen: ${mm} millimeter.`, ask: 'Räkna de små mellanrummen efter den sista hela centimetern.', hint: `Efter ${b} cm är det ${mm} små mellanrum: ${mm} mm.`,
      wrong: { [mm + 1]: 'Räkna mellanrummen, inte strecken. Det första strecket är där centimetern slutar.' } }] });
}
export const ruler = { id: 'ruler', make: mkRuler, levels: [
  () => mkRuler(0, 10 * rnd(2, 7)),
  () => mkRuler(0, 10 * rnd(1, 6) + rnd(1, 9)),
  () => { const from = 10 * rnd(1, 3); return mkRuler(from, from + 10 * rnd(1, 3) + rnd(1, 9)); }] };

// Geometriska former: [sides, right angles, is it a rectangle]. A square is a rectangle, however it is turned.
const FIGURES = { triangel: [3, 0], rätvinklig: [3, 1], kvadrat: [4, 4, 1], vriden: [4, 4, 1], rektangel: [4, 4, 1], stående: [4, 4, 1], parallellogram: [4, 0], parallelltrapets: [4, 0], femhörning: [5, 0], sexhörning: [6, 0] };
const RIGHT = 'En rät vinkel är som hörnet på ett papper.';
export function mkShape(name) {
  const [s, r] = FIGURES[name];
  return quiz({ text: 'Formernas kammare', story: 'Undersök figuren.', lines: [{ pic: { kind: 'shapes', list: [name] } }], ans: s, result: `Figuren har ${s} sidor, ${s} hörn och ${r == 1 ? '1 rät vinkel' : `${r || 'inga'} räta vinklar`}`, fields: [
    { before: 'Sidor:', v: s, say: `Jag räknar sidorna runt figuren: ${s}.`, ask: 'Räkna sidorna runt figuren.', hint: `Figuren har ${s} sidor.` },
    { before: 'Hörn:', v: s, say: `Där två sidor möts är ett hörn. En figur har lika många hörn som sidor: ${s}.`, ask: 'Där två sidor möts är ett hörn. Hur många är de?', hint: `Lika många hörn som sidor: ${s}.` },
    { before: 'Räta vinklar:', v: r, say: `${RIGHT} Här finns ${r || 'ingen sådan'}.`, ask: `${RIGHT} Hur många sådana hörn har figuren?`, hint: `${RIGHT} Här finns ${r || 'ingen sådan'}: skriv ${r}.`,
      wrong: name == 'vriden' ? { 0: 'Vrid på huvudet: hörnen är fortfarande räta. En vriden kvadrat är en kvadrat.' } : {} }] });
}
const QUESTIONS = {
  rect: ['Hur många av figurerna är rektanglar?', f => f[2], 'En rektangel har fyra räta vinklar. Kvadraten har det också, även när den är vriden, så den räknas med.'],
  quad: ['Hur många av figurerna är fyrhörningar?', f => f[0] == 4, 'Alla figurer med fyra hörn är fyrhörningar, också de sneda.'],
  corners: ['Hur många hörn har figurerna tillsammans?', f => f[0], 'Räkna hörnen på en figur i taget och lägg ihop dem.'],
  right: ['Hur många räta vinklar har figurerna tillsammans?', f => f[1], `${RIGHT} Räkna dem på en figur i taget.`],
};
export function mkShapes(list, ask) {
  const [story, count, why] = QUESTIONS[ask], F = list.map(n => FIGURES[n]), v = F.reduce((a, f) => a + +(count(f) ?? 0), 0);
  const squares = list.filter(n => n == 'kvadrat' || n == 'vriden').length, straight = F.filter(f => f[2]).length;
  return quiz({ text: 'Formernas kammare', story, lines: [{ pic: { kind: 'shapes', list } }], ans: v, result: `Svaret är ${v}`, fields: [
    { before: 'Antal:', v, say: `${why} Det blir ${v}.`, ask: why, hint: `${why} Det blir ${v}.`,
      wrong: ask == 'rect' ? { [v - squares]: why, [v - list.filter(n => n == 'vriden').length]: why } : ask == 'quad' ? { [straight]: why } : {} }] });
}
const some = n => pick(() => Array.from({ length: n }, () => any(Object.keys(FIGURES))), l => new Set(l).size == n && l.some(x => x == 'kvadrat' || x == 'vriden') && l.some(x => FIGURES[x][0] == 4 && !FIGURES[x][2]));
export const shapes = { id: 'shapes', make: mkShape, levels: [
  () => mkShape(any(Object.keys(FIGURES))),
  () => mkShapes(some(4), any(['rect', 'quad'])),
  () => mkShapes(some(4), any(['corners', 'right', 'rect']))] };

// Omkrets: the way round. Every side is walked once.
export function mkPerimeter(w, h, bare) {
  const P = 2 * (w + h), all = `Två långsidor och två kortsidor: ${2 * w} + ${2 * h} = ${P} m.`;
  return quiz({ text: 'Repet runt fältet', story: 'Repsträckarna lägger ett rep runt hela fältet. Hur långt rep behövs?', lines: [{ pic: { kind: 'rect', w, h, unit: 'm' } }], ans: P, result: `Omkretsen är ${P} m`, fields: [
    !bare && { before: `2 · ${w} =`, v: 2 * w, say: `Omkretsen är vägen runt. Fältet har två långsidor: 2 · ${w} = ${2 * w}.`, ask: `Fältet har två långsidor. Räkna 2 · ${w}.`, hint: `2 · ${w} = ${2 * w}.` },
    !bare && { before: `2 · ${h} =`, v: 2 * h, say: `Och två kortsidor: 2 · ${h} = ${2 * h}.`, ask: `Och två kortsidor: 2 · ${h}.`, hint: `2 · ${h} = ${2 * h}.` },
    { before: 'Omkretsen är', after: 'm', v: P, say: `Tillsammans: ${2 * w} + ${2 * h} = ${P} m.`, ask: bare ? 'Repet går runt hela fältet. Lägg ihop alla fyra sidorna.' : `Lägg ihop: ${2 * w} + ${2 * h}.`, hint: all,
      wrong: { [w + h]: `Du lade ihop två sidor. Repet går runt hela fältet. ${all}`, [w * h]: `Det där är arean, rutorna inuti. Omkretsen är vägen runt. ${all}` } }] });
}
export function mkAround(sides) {
  const P = sides.reduce((a, b) => a + b), sq = sides.length == 1, how = sq ? `En kvadrat har fyra lika långa sidor: 4 · ${sides[0]} = ${4 * sides[0]} m.` : `Jag går runt och lägger ihop varje sida: ${sides.join(' + ')} = ${P} m.`;
  return quiz({ text: 'Repet runt fältet', story: sq ? 'Fältet är en kvadrat. Hur långt rep går runt det?' : 'Fältet har tre sidor. Hur långt rep går runt det?',
    lines: [{ pic: sq ? { kind: 'rect', w: sides[0], h: sides[0], unit: 'm', sides: 1 } : { kind: 'tri', sides, unit: 'm' } }], ans: sq ? 4 * P : P, result: `Omkretsen är ${sq ? 4 * P : P} m`,
    fields: [{ before: 'Omkretsen är', after: 'm', v: sq ? 4 * P : P, say: how, ask: 'Gå runt figuren och lägg ihop alla sidor.', hint: how, wrong: sq ? { [2 * P]: how } : {} }] });
}
// The other way: what is left of the rope when the two long sides are laid.
export function mkSide(w, h) {
  const P = 2 * (w + h);
  return quiz({ text: `Omkrets ${P} m, långsida ${w} m`, story: `Ett rektangulärt fält har omkretsen ${P} m. Långsidan är ${w} m. Hur lång är kortsidan?`, ans: h, result: `Kortsidan är ${h} m`, fields: [
    { before: `${P} − 2 · ${w} =`, v: 2 * h, say: `Jag tar bort de två långsidorna från omkretsen: ${P} − ${2 * w} = ${2 * h}.`, ask: `De två långsidorna är 2 · ${w} = ${2 * w}. Hur mycket av repet är kvar?`, hint: `${P} − ${2 * w} = ${2 * h}.` },
    { before: 'Kortsidan är', after: 'm', v: h, say: `Det som är kvar räcker till två kortsidor: ${2 * h} / 2 = ${h} m.`, ask: `${2 * h} m räcker till två kortsidor. Hur lång är en?`, hint: `${2 * h} / 2 = ${h}.`, wrong: { [2 * h]: `${2 * h} m är två kortsidor. Dela med 2.` } }] });
}
const field = (lo, hi) => pick(() => [rnd(lo + 1, hi), rnd(lo, hi - 1)], ([w, h]) => w > h && w < 3.2 * h);
export const perimeter = { id: 'perimeter', make: mkPerimeter, levels: [
  () => mkPerimeter(...field(3, 12)),
  () => any([() => mkPerimeter(...field(4, 25), true), () => mkAround([rnd(4, 15)]), () => mkAround(pick(() => [rnd(5, 12), rnd(4, 9), rnd(4, 9)], ([a, b, c]) => a < b + c))])(),
  () => mkSide(...field(3, 15))] };

// Area: how many squares fit. Rows of tiles are the table again.
export function mkArea(w, h, tiles, bare) {
  const A = w * h, how = `${h} rader med ${w} i varje: ${w} · ${h} = ${A}.`;
  return quiz({ text: 'Fältets plattor', story: tiles ? 'Hur många plattor täcker fältet?' : 'Hur stor är fältets area?', lines: [{ pic: { kind: 'rect', w, h, unit: 'm', tiles, sides: tiles ? 0 : 2 } }], ans: A,
    result: tiles ? `Fältet täcks av ${A} plattor` : `Arean är ${A} m²`, fields: [
      !bare && { before: 'Plattor i en rad:', v: w, say: `Area är hur många rutor som får plats. Jag räknar en rad: ${w} plattor.`, ask: 'Hur många plattor ligger i en rad?', hint: `En rad har ${w} plattor.` },
      !bare && { before: 'Antal rader:', v: h, say: `Det är ${h} rader.`, ask: 'Hur många rader är det?', hint: `Det är ${h} rader.` },
      { before: bare ? 'Arean är' : `${w} · ${h} =`, after: tiles ? 'plattor' : 'm²', v: A, say: `${h} rader med ${w} i varje. Det är tabellen: ${w} · ${h} = ${A}.`, ask: bare ? 'Tänk dig fältet lagt med plattor som är en meter breda. Hur många i en rad, och hur många rader?' : `${h} rader med ${w} i varje. Räkna ${w} · ${h}.`, hint: how,
        wrong: { [2 * (w + h)]: `Det där är omkretsen, vägen runt. Arean är rutorna inuti. ${how}`, [w + h]: `Area är längden gånger bredden, inte plus. ${how}` } }] });
}
export function mkBoth(w, h) {
  const P = 2 * (w + h), A = w * h, way = `Omkretsen är vägen runt: ${2 * w} + ${2 * h} = ${P} m.`, in_ = `Arean är rutorna inuti: ${w} · ${h} = ${A} m².`;
  return quiz({ text: 'Fältets mått', story: 'Fältet ska både hägnas in och sås. Bestäm omkretsen och arean.', lines: [{ pic: { kind: 'rect', w, h, unit: 'm' } }], ans: P, result: `Omkretsen är ${P} m och arean ${A} m²`, fields: [
    { before: 'Omkrets:', after: 'm', v: P, say: way, hint: way, wrong: { [A]: `Det där är arean. ${way}` } },
    { before: 'Area:', after: 'm²', v: A, say: in_, hint: in_, wrong: { [P]: `Det där är omkretsen. ${in_}` } }] });
}
export const area = { id: 'area', make: mkArea, levels: [
  () => mkArea(rnd(4, 8), rnd(2, 5), true),
  () => mkArea(...field(3, 9), false, true),
  () => mkBoth(...field(3, 9))] };
