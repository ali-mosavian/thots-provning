// Run: node test-thot.mjs
import assert from 'node:assert/strict';
import { METHODS, gen, make } from './thot/js/math/index.js';
import { chain, wrongIds } from './thot/js/math/core.js';
import { createProgress, mergeProgress, memoryStorage, DAY } from './thot/js/game/progress.js';
import { runScript, wayOf, command, knows } from './thot/js/game/director.js';
import { plan, SHAFT } from './thot/js/engine/scene.js';
import { OBSTACLES } from './thot/js/game/obstacles.js';
import { HALLS } from './thot/js/engine/halls.js';
import { numerals, tally } from './thot/js/engine/numerals.js';
import './thot/js/game/commands.js';
import { LEVELS, rooms } from './thot/js/levels/index.js';
import { resumed } from './thot/js/game/director.js';
import { createStore } from './thot/js/engine/store.js';
import { words } from './thot/js/math/number.js';
import { said as spoken } from './thot/js/math/time.js';
import './thot/js/game/vault.js';
import { mergeFacts } from './thot/js/game/facts.js';

const level = LEVELS[1], CHAMBERS = LEVELS.flatMap(l => [...l.chambers, l.trial]);

const num = s => Number(String(s).replace(/\s/g, ''));
// What each method's answer must be, worked out independently from the problem text.
const TRUTH = {
  add: t => t.split(' + ').map(num).reduce((a, b) => a + b),
  sub: t => { const [a, b] = t.split(' − ').map(num); return a - b; },
  mul: t => { const [a, b] = t.split(' · ').map(num); return a * b; },
  div: t => { const [a, b] = t.split(' / ').map(num); return Math.floor(a / b); },
};
Object.assign(TRUTH, { add3: TRUTH.add, rest: TRUTH.div, longdiv: TRUTH.div });

const inputs = L => (L.kind == 'grid' ? L.rows.flatMap(r => r.cells ?? []) : L.parts.flatMap(p => p.frac ? p.frac.flat() : [p])).filter(c => c?.id).map(c => c.id);

function sound(p, tag) {
  // following the taught steps exactly must give an accepted answer
  const vals = {};
  for (const s of p.steps) for (const c of s.cells) vals[c.id] = String(c.v);
  assert.deepEqual(wrongIds(p, vals), [], `${tag}: taught steps are rejected`);
  const bad = { ...vals, [p.order[0]]: String((+vals[p.order[0]] + 1) % 10) };
  assert.notEqual(wrongIds(p, bad).length, 0, `${tag}: a wrong digit is accepted`);
  assert.notEqual(wrongIds(p, {}).length, 0, `${tag}: an empty tablet is accepted`);
  // every box the steps write in exists on the sheet exactly once, and every answer box is taught
  const onSheet = inputs(p.layout);
  assert.equal(new Set(onSheet).size, onSheet.length, `${tag}: a box appears twice`);
  for (const id of Object.keys(vals)) assert.ok(onSheet.includes(id), `${tag}: step writes in ${id}, which is not on the sheet`);
  for (const id of p.order) assert.ok(id in vals, `${tag}: answer box ${id} is never taught`);
  for (const s of p.steps) for (const t of [s.say, ...s.cells.flatMap(c => [c.ask, c.hint])]) assert.ok(!/undefined|NaN|null/.test(t), `${tag}: bad text "${t}"`);
}

for (const [id, m] of METHODS) for (let l = 0; l < m.levels.length; l++) for (let i = 0; i < 300; i++) {
  const p = gen(id, l), tag = `${id}/${l} ${p.text}`;
  for (const q of chain(p)) sound(q, tag);
  if (TRUTH[id]) assert.equal(p.ans, TRUTH[id](p.text), `${tag}: stored answer`);
}
// the chained and the worded ones, checked against their own definitions
for (let i = 0; i < 300; i++) {
  const p = gen('mulsteps', 1), [a, , m, op, c] = p.text.split(' ');
  assert.equal(p.final, op == '+' ? a * m + +c : a * m - c, p.text);
  const e = gen('eq', i % 2), [lhs, rhs] = e.text.split(' = ');
  assert.equal(Function('x', `return ${lhs.replace('·', '*').replace('−', '-')}`)(e.ans), +rhs, e.text);
}
// subtraction: what stands above each column after the växling, minus what stands below, is the digit written
for (let i = 0; i < 300; i++) {
  const p = gen('sub', 2), [a, b] = p.text.split(' − '), top = [...a].map(Number), bot = [...b.padStart(a.length, '0')].map(Number);
  for (const s of p.steps) for (const c of s.cells) if (c.id[0] == 'b') top[c.col] = c.v;
  let borrow = 0;
  for (let c = a.length - 1; c >= 0; c--) { const want = a[c] - borrow - bot[c], lent = want < 0; assert.equal(p.exp['r' + c], String(want + (lent ? 10 : 0)), p.text); borrow = +lent; }
}
// worksheet items with their facit answers (Alfa AB 22, 24, 27, 29, 31, 32)
for (const [p, ans] of [
  [make('add', 777, 315), 1092], [make('add', 362, 948), 1310], [make('add', 63, 19), 82],
  [make('sub', 62, 19), 43], [make('sub', 534, 279), 255], [make('sub', 753, 555), 198], [make('sub', 402, 178), 224],
  [make('mul', 602, 9), 5418], [make('mul', 410, 8), 3280], [make('mul', 23, 4), 92],
  [make('div', 408, 4), 102], [make('div', 6575, 5), 1315], [make('div', 36, 2), 18], [make('longdiv', 616, 4), 154],
]) { assert.equal(p.ans, ans); sound(p, 'facit ' + p.text); }

// Box ids count columns from the left: in 47 + 38, r0 is the tens and r1 the ones.
// A known mistake gets its own explanation instead of a bare "wrong" (plan sketch, principle 5).
const said = (p, vals, word) => assert.match(p.diagnose(vals) ?? '', word, `${p.text}: ${JSON.stringify(vals)} should mention ${word}`);
said(make('add', 47, 38), { r1: '5', r0: '7' }, /minnessiffran/);
said(make('sub', 83, 47), { r1: '4', r0: '4' }, /minsta/);
said(make('sub', 83, 47), { r0: '4', r1: '6' }, /ett mindre/);
said(make('mul', 26, 4), { r0: '1', r1: '6', r2: '4' }, /före multiplikationen/);
said(make('mul', 26, 4), { r2: '4', r1: '8', r0: '0' }, /glömde minnessiffran/);
said(make('div', 408, 4), { q0: '1', q1: '2', q2: '0' }, /Nollan/);
said(make('rest', 23, 5), { q: '3', r: '8' }, /större än nämnaren/);
said(make('eq', 'add', 125, 300), { x0: '4', x1: '2', x2: '5' }, /motsatt/);
assert.equal(make('add', 47, 38).diagnose({ r1: '9', r0: '9' }), null, 'an unknown mistake must not be given a made-up cause');

// Spaced review: right answers push a skill out to 1, 3, 7 and 21 days; a miss brings it back the next day.
{
  let t = 0;
  const store = memoryStorage(), pr = createProgress(store, () => t);
  assert.deepEqual(pr.due(), [], 'nothing is due before anything is learned');
  for (const gap of [1, 3, 7, 21, 21]) {
    pr.record('add', true);
    t += gap * DAY - 1; assert.deepEqual(pr.due(), [], `due before ${gap} days`);
    t += 1; assert.deepEqual(pr.due(), ['add'], `not due after ${gap} days`);
  }
  pr.record('add', false);
  t += DAY; assert.deepEqual(pr.due(), ['add'], 'a miss is not back the next day');
  pr.addGold(5); pr.finish('add');
  const again = createProgress(store, () => t);
  assert.ok(again.gold == 5 && again.isDone('add') && again.due().length == 1, 'progress is lost between visits');
  assert.doesNotThrow(() => createProgress(null).record('add', true), 'the game must run without storage');
}

// The director: scripts are data, unknown commands fail loudly, `unless` skips.
{
  const seen = [];
  command('test-mark', (ctx, a) => seen.push(a.n));
  await runScript([['test-mark', { n: 1 }], ['test-mark', { n: 2, unless: 'skip' }], ['test-mark', { n: 3 }]], { flags: { skip: true } });
  assert.deepEqual(seen, [1, 3]);
  await assert.rejects(runScript([['nope']], { flags: {} }), /Okänt kommando/);
}
// Every chamber was once the same row of doors, so the floor felt like one chamber played nine times.
{
  for (const l of LEVELS) { const ways = l.chambers.map(c => wayOf(c.script).join()); assert.equal(new Set(ways).size, ways.length, `${l.id}: two chambers have the same obstacles in the same order`); }
  // a chamber built around a machine may use little else; any other needs three kinds
  for (const c of CHAMBERS) assert.ok(wayOf(c.script).includes('lift') || new Set(wayOf(c.script)).size >= 3, `${c.id}: fewer than three kinds of obstacle`);
  assert.throws(() => plan(['moat']), /Okänt hinder/);
  // Obstacles once stood 5.6 m apart in a passage 3 m high, each one on the heels of the last: nothing had room to be a place.
  {
    const { doors, gate } = plan(['stones', 'bridge', 'door', 'bars']), all = [...doors, gate];
    for (let i = 1; i < all.length; i++) {
      assert.ok(all[i].x - all[i - 1].x >= 850, `obstacle ${i} stands ${all[i].x - all[i - 1].x} from the one before`);
      assert.ok(all[i].x - (all[i - 1].pit?.to ?? all[i - 1].x) >= 400, `obstacle ${i} has too little floor before it`);
    }
  }
  // The signs of a bridge and of the stones once stood beyond their chasm, where the player who must write on them could not reach.
  for (const d of plan(['door', 'bars', 'bridge', 'stones']).doors) assert.ok(!d.pit || d.at <= d.pit.from, `${d.kind}: its signs are across the pit`);
}
// "All the levels are the same": the six floors were one corridor with the same obstacles under a wash of colour, so nothing
// drew the player on to the next. A floor has a hall of its own, and an obstacle met on no other floor in most of its chambers.
{
  const kinds = l => new Set(l.chambers.flatMap(c => wayOf(c.script)));
  for (const l of LEVELS) {
    const own = [...kinds(l)].filter(k => LEVELS.every(o => o == l || !kinds(o).has(k)));
    assert.ok(HALLS[l.look] && l.lure, `${l.id}: no hall of its own, or nothing said of it`);
    assert.equal(own.length, 1, `${l.id}: ${own.length} obstacles of its own`);
    const with_ = l.chambers.filter(c => wayOf(c.script).includes(own[0])).length;
    assert.ok(with_ * 2 >= l.chambers.length, `${l.id}: its ${own[0]} is in ${with_} of ${l.chambers.length} chambers`);
  }
  const looks = LEVELS.map(l => HALLS[l.look]), far = (a, b) => Math.hypot(...a.map((v, j) => v - b[j]));
  for (const [i, a] of looks.entries()) for (const b of looks.slice(i + 1)) assert.ok(a != b && far(a.stone, b.stone) + far(a.night, b.night) > 20, 'two floors are of the same stone in the same dark');
  // the light at the top of the stairs is the next hall's, so the way up shows where it leads
  assert.ok(far(HALLS.sun.glow, HALLS.scales.glow) > 60, 'the stairs to every floor end in the same light');
}
// The level script only uses commands and methods that exist, and every lesson can be built.
for (const c of CHAMBERS) {
  assert.ok(wayOf(c.script).length > 0 && c.explain && c.title, `${c.id}: incomplete chamber`);
  for (const d of plan(wayOf(c.script)).doors) assert.ok(OBSTACLES[d.kind], `${c.id}: no way past a ${d.kind}`);
  for (const [name, arg = {}] of c.script) {
    assert.ok(knows(name), `${c.id}: unknown command ${name}`);
    if (arg.skill) gen(arg.skill, arg.level ?? 0);
    if (arg.problem) for (const q of chain(make(...arg.problem))) sound(q, `${c.id} demo`);
    for (const [skill, lv] of arg.tasks ?? []) gen(skill, lv);
  }
}
// The ring Thot draws: around two points it is a capsule, drawn clockwise from above the first point.
{
  const { ringPath } = await import('./thot/js/ui/ring.js');
  assert.equal(ringPath([{ x: 0, y: 0 }, { x: 10, y: 0 }], 2), 'M0 -2L10 -2A2 2 0 0 1 10 2L0 2A2 2 0 0 1 0 -2Z');
  // kort division marks what the ring goes around: every digit of the dividend, the carry boxes, and the divisor for every column
  const cells = make('div', 975, 3).layout.parts[0].frac;
  assert.ok(cells[0].every(c => c.ring) && cells[1][0].ring && cells[1][0].col == '*', 'kort division does not mark its ring');
}
{
  // a dark chamber starts with every wall torch dead; any other burns from the start
  const { doors, gate } = plan(['door', 'bars'], { dark: true });
  assert.ok([...doors, gate].every(d => d.fire === 0), 'a dark chamber starts with torches burning');
  assert.ok(plan(['door']).doors[0].fire === 1 && plan(['door']).gate.fire === 1, 'an ordinary chamber starts dark');
  // a door says its numbers sign by sign: 47 is four heel bones and seven strokes
  assert.deepEqual(tally(1203), [3, 0, 2, 1]);
  const drawn = numbers => { let n = 0; const c = new Proxy({}, { get: (o, k) => k == 'beginPath' ? () => n++ : o[k] ?? (() => {}), set: (o, k, v) => (o[k] = v, true) }); return numerals(c, numbers, 150, 164) && n; };
  assert.equal(drawn([47, 38]), 4 + 7 + 3 + 8);
  assert.equal(drawn([12000]), false, 'a number the script cannot write was drawn anyway');
}
{
  // the column being worked is counted in signs: 7 + 8 strokes, and once the digit is written ten of them fuse into one heel bone
  const { picture } = await import('./thot/js/ui/pictures.js');
  const [ones, tens] = make('add', 47, 38).steps.map(s => s.count), n = (s, w) => s.split(w).length - 1;
  assert.deepEqual([ones, tens], [{ place: 0, groups: [7, 8], carried: 0 }, { place: 1, groups: [4, 3], carried: 1 }]);
  const before = picture({ kind: 'count', ...ones }), after = picture({ kind: 'count', ...ones, done: true });
  assert.deepEqual([n(before, '<path'), n(before, 'fuse'), n(after, 'class="fuse"'), n(after, 'born')], [15, 0, 10, 1]);
  assert.equal(n(picture({ kind: 'count', ...tens }), 'class="lent"'), 1, 'the carried ten is not among the tens');
  // 82 - 47: two strokes cannot give seven, so a heel bone breaks into ten and seven of the twelve are spent
  const lend = make('sub', 82, 47).steps[0].count, broke = picture({ kind: 'count', ...lend, done: true });
  assert.deepEqual(lend, { place: 0, have: 2, take: 7, lend: true });
  assert.deepEqual([n(broke, 'break'), n(broke, 'born'), n(broke, 'gone')], [1, 10, 7]);
}
{
  // lifts named one after another ride one shaft: same place, each landing one drop below the last, and the passage goes on at the bottom
  const { doors, gate, shafts, stretches, ground } = plan(['door', 'lift', 'lift', 'lift']), [door, a, b, c] = doors, [s] = shafts;
  assert.deepEqual([a.x, b.x, c.x].map(x => x - a.x), [0, 0, 0]);
  assert.deepEqual([door, a, b, c, gate].map(d => d.depth), [0, 0, SHAFT.drop, 2 * SHAFT.drop, 3 * SHAFT.drop]);
  const stand = a.x - 125;   // where the player stops, which must be on the lift
  assert.ok(stand > s.from && stand < s.to, 'the player does not stand on the lift');
  assert.equal(ground(stand), 0);
  a.o = 1; assert.equal(ground(stand), SHAFT.drop, 'the lift did not carry the player down');
  b.o = c.o = 1; assert.equal(ground(stand), ground(gate.x), 'the lift does not land level with the passage below');
  assert.deepEqual(stretches.map(p => p.depth), [0, 3 * SHAFT.drop]);
  assert.ok(OBSTACLES.lift, 'no way down a lift');
}
{
  // the table: 55 facts, the easy tables met first and the hard ones last, each taught with the right product
  const { FACTS, createFacts, FAST, BUDGET, NEW } = await import('./thot/js/game/facts.js'), { fact } = await import('./thot/js/math/table.js');
  assert.equal(new Set(FACTS).size, 55);
  assert.equal(FACTS[0], '1x1');
  assert.deepEqual(FACTS.slice(-6).sort(), ['6x6', '6x7', '6x8', '7x7', '7x8', '8x8']);
  for (const k of FACTS) for (const flip of [false, true]) {
    const f = fact(k, flip);
    assert.equal(f.v, f.a * f.b); assert.equal(f.pic.rows * f.pic.cols, f.v, `${k}: the grid is not the fact`);
    assert.ok(f.say.includes(String(f.v)) && !/undefined|NaN/.test(f.say), `${k}: "${f.say}" does not reach ${f.v}`);
  }
  assert.equal(fact('6x7').say.replace(/\u00a0/g, ' '), 'Fem gånger, och en till: 5 · 7 = 35, och 35 + 7 = 42.');

  let t = 1e12;
  const store = memoryStorage(), facts = createFacts(store, () => t), round = facts.round();
  // known at once and quickly: gold, and not asked again for days
  assert.equal(round.next(0), '1x1');
  assert.equal(round.answer('1x1', true, FAST), 'fast');
  assert.equal(facts.stone('1x1'), 'gold');
  // right but slow is not yet known by heart
  const slow = round.next(0);
  assert.equal(round.answer(slow, true, FAST + 1), 'slow');
  assert.equal(facts.stone(slow), 'lit');
  // a miss comes back after two others, then after five more, and is then due tomorrow
  const missed = round.next(0), seen = [];
  assert.equal(round.answer(missed, false, 900), 'miss');
  assert.equal(facts.stone(missed), 'learning');
  const until = () => { let k, i = 0; while ((k = round.next(0)) != missed) { seen.push(k); round.answer(k, true, 900); i++; } return i; };
  assert.equal(until(), 2, 'a missed fact did not come back after two others');
  assert.equal(round.answer(missed, true, 900), 'again');
  assert.equal(until(), 5, 'a fact right once did not come back after five more');
  assert.equal(round.answer(missed, true, 900), 'learned');
  assert.equal(facts.stone(missed), 'lit');
  t += DAY; assert.equal(facts.stone(missed), 'lit due'); t -= DAY;
  // no more than a few facts are learned at once: with that many missed, nothing unseen is brought in
  const before = facts.counts().unseen;
  for (let i = 0; i < NEW; i++) round.answer(round.next(0), false, 900);
  assert.equal(facts.counts().unseen, before - NEW);
  const gold = facts.of('1x1').box;
  for (let i = 0; i < 5; i++) { const k = round.next(0); round.answer(k, true, 900); }   // too few for any of them to be learned
  assert.equal(facts.counts().unseen, before - NEW, 'new facts were brought in while others were still being learned');
  assert.equal(facts.of('1x1').box, gold, 'a fact asked only to fill a gap moved up');
  // past the budget nothing new comes, and the round ends once nothing is being learned
  for (let k, i = 0; (k = round.next(BUDGET)); i++) { assert.ok(i < 40, 'the round never ends'); round.answer(k, true, 900); }
  assert.equal(facts.counts().unseen, before - NEW);
  // the wall is kept between visits, and what is due is asked first the next day
  const again = createFacts(store, () => t + DAY);
  assert.equal(again.stone('1x1'), 'gold');
  assert.equal(again.round().next(0), slow);
}

// ---- The floors above and below the second ----
// Answers worked out here from what the task shows, not from the method's own arithmetic.
const typedOf = p => p.order.map(id => p.exp[id]).join('');
const plainNum = t => t.replace(/(?<=\d)\s(?=\d)/g, '');
const calc = t => { const [a, op, b] = plainNum(t).split(' '); return { '+': +a + +b, '−': a - b, '·': a * b, '/': a / b }[op]; };
const picOf = p => p.layout.parts.find(x => x?.pic)?.pic;
for (let i = 0; i < 300; i++) {
  for (const [id, levels] of [['headadd', 3], ['headsub', 3], ['times', 3], ['divfact', 3], ['shift', 2], ['zeros', 3]]) for (let l = 0; l < levels; l++) {
    const p = gen(id, l); assert.equal(p.ans, calc(p.text), `${id}/${l} ${p.text}`);
  }
  for (const id of ['eq1', 'eq4']) { const e = gen(id, i % 2), [lhs, rhs] = e.text.split(' = '); assert.equal(Function('x', `return ${lhs.replace('·', '*').replace('−', '-')}`)(e.ans), +rhs, e.text); }
  // what a digit is worth is where it stands, counted from the right
  { const p = gen('place', 0), [, d, n] = plainNum(p.text).match(/Siffran (\d) i (\d+)/); assert.equal(p.ans, d * 10 ** (n.length - 1 - n.indexOf(d)), p.text); }
  { const p = gen('place', 2); assert.equal(typedOf(p), String(picOf(p).n), 'the signs and the answer differ'); }
  // the arrow stands a share of the way along the rope
  for (let l = 0; l < 3; l++) { const p = gen('line', l), r = picOf(p), to = r.from + r.n * r.step; assert.equal(p.ans, r.from + (to - r.from) * r.at / r.n, `line/${l}`); }
  // rounding: the nearer neighbour, and up when it is as far to both
  for (let l = 0; l < 3; l++) {
    const p = gen('round', l), [, n, name] = plainNum(p.text).match(/(\d+) till närmaste (\w+)/), to = { tiotal: 10, hundratal: 100, tusental: 1000 }[name], lo = n - n % to;
    assert.equal(p.ans, n - lo < to - (n - lo) ? lo : lo + to, p.text);
  }
  // time between two moments, in minutes
  for (let l = 0; l < 2; l++) {
    const p = gen('timediff', l), [h1, m1, h2, m2] = p.text.match(/\d+/g).map(Number), [, h, m] = p.result.match(/(\d+) h (\d+) min/);
    assert.equal(h * 60 + +m, h2 * 60 + m2 - h1 * 60 - m1, p.text); assert.ok(m < 60, `${p.text}: ${m} minutes written as minutes`);
  }
  { const p = gen('timediff', 2), [h1, m1, dh, dm] = p.text.match(/\d+/g).map(Number), [, h, m] = p.result.match(/(\d+)\.(\d+)/); assert.equal(h * 60 + +m, h1 * 60 + m1 + dh * 60 + dm, p.text); assert.ok(m < 60); }
  // a clock read off its face, and a time said in words, written the same way
  { const p = gen('clock', 0), c = picOf(p); assert.equal(typedOf(p), `${c.h}${String(c.m).padStart(2, '0')}`); }
  { const p = gen('day24', 1), [a, b] = p.result.match(/\d+\.\d+/g).map(t => t.split('.').map(Number)); assert.equal(Math.abs(a[0] - b[0]), 12, p.result); assert.equal(a[1], b[1], p.result); }
  // a chart read by its bars
  for (let l = 0; l < 3; l++) {
    const p = gen('chart', l), c = picOf(p), story = p.layout.story, [a, b] = c.names.filter(n => story.includes(` ${n}`)).sort((x, y) => story.indexOf(` ${x}`) - story.indexOf(` ${y}`)).map(n => c.vals[c.names.indexOf(n)]);
    assert.equal(p.ans, /fler/.test(story) ? a - b : /tillsammans/.test(story) ? a + b : a, story);
    assert.ok(c.vals.every(v => v % c.step == 0), 'a bar ends between two lines');
  }
  for (let l = 0; l < 3; l++) { const p = gen('mean', l), v = p.text.match(/\d+/g).map(Number); assert.equal(p.ans, v.reduce((x, y) => x + y) / v.length, p.text); assert.ok(Number.isInteger(p.ans), p.text); }
  for (let l = 0; l < 2; l++) { const p = gen('estimate', l), [a, op, b] = plainNum(p.text).split(' '), to = /hundratal/.test(p.layout.story) ? 100 : 1000, near = n => Math.floor(n / to + .5) * to; assert.equal(p.ans, op == '+' ? near(+a) + near(+b) : near(+a) - near(+b), p.text); }
  // every unit task: both sides of what it states weigh the same in the smallest unit
  const BASE = { mil: 1e7, km: 1e6, m: 1e3, dm: 100, cm: 10, mm: 1, l: 1e3, dl: 100, cl: 10, ml: 1, ton: 1e6, kg: 1e3, hg: 100, g: 1 };
  const amount = side => { let sign = 1, sum = 0; for (const [, op, n, u] of plainNum(side).matchAll(/([+−])?\s*(\d+) ([a-z]+)/g)) { if (op) sign = op == '+' ? 1 : -1; sum += sign * n * BASE[u]; } return sum; };
  for (const id of ['length', 'lensum', 'volume', 'volsum', 'weight', 'wsum']) for (let l = 0; l < 3; l++) {
    const p = gen(id, l), [left, right] = p.result.split(' = ');
    assert.equal(amount(left), amount(right), `${id}/${l}: ${p.result}`); assert.ok(amount(left) > 0, p.result);
  }
  { const p = gen('perimeter', 0), r = picOf(p); assert.equal(p.ans, r.w + r.h + r.w + r.h); }
  { const p = gen('area', 0), r = picOf(p); let tiles = 0; for (let x = 0; x < r.w; x++) for (let y = 0; y < r.h; y++) tiles++; assert.equal(p.ans, tiles); }
  { const p = gen('share', 0), b = picOf(p); assert.equal(p.exp.n, String(b.n)); assert.equal(p.exp.t, String(b.k)); }
  { const p = gen('ruler', 2), r = picOf(p), [cm, mm = 0] = p.result.match(/\d+/g); assert.equal(cm * 10 + +mm, r.to - r.from, p.result); }
}
assert.deepEqual([3047, 1100, 2015, 990, 7].map(words), ['tretusen fyrtiosju', 'ettusen etthundra', 'tvåtusen femton', 'niohundra nittio', 'sju']);
assert.deepEqual([[2, 30], [11, 25], [12, 45], [3, 0], [9, 40], [6, 35]].map(t => spoken(...t)), ['halv tre', 'fem i halv tolv', 'kvart i ett', 'tre', 'tjugo i tio', 'fem över halv sju']);
assert.equal(typedOf(make('day24', 15, 0)), '1500'); assert.equal(typedOf(make('day24', 19, 30, true)), '730');
assert.equal(typedOf(make('timeunits', 1, 3)), '60180');
assert.equal(typedOf(make('shapes', 'vriden')), '444');
// the mistakes Thot is meant to recognise are recognised
{
  const miss = (p, id, typed) => p.diagnose(Object.fromEntries([...p.order.map(k => [k, p.exp[k]]), ...[...typed].map((d, k) => [`${id}.${k}`, d])]));
  assert.match(miss(make('headsub', 52, 38), 'f2', '26'), /minsta siffran/);
  assert.match(miss(make('headadd', 38, 47), 'f2', '75'), /tiotal till/);
  assert.match(miss(make('divfact', 4, 6), 'f1', '20'.slice(0, 1)) ?? 'ingen', /ingen/, 'a wrong answer of another length cannot be typed, so nothing is claimed');
  assert.match(miss(make('timediff', 9, 40, 11, 15, true), 'f1', '75'), /60 minuter/);
  assert.match(miss(make('round', 347, 10, true), 'f0', '340'), /uppåt/);
  assert.match(miss(make('perimeter', 8, 5, true), 'f0', '13'), /två sidor/);
  assert.match(miss(make('area', 6, 4, false, true), 'f0', '20'), /omkretsen/);
  assert.equal(miss(make('headadd', 38, 47), 'f2', '86'), null, 'an ordinary slip is not called a known mistake');
}
// "It should start where you left off, and for new users it should go to main menu": nothing saved told a new player from
// one who had played, or which room a player was in when the game was closed.
{
  const store = memoryStorage(), pr = createProgress(store);
  assert.ok(pr.isNew, 'a player with nothing saved is not taken for new');
  pr.here = 'clock';
  assert.ok(!pr.isNew, 'a player inside a room is taken for new');
  assert.equal(createProgress(store).here, 'clock', 'the room a player was in is forgotten when the game is closed');
  const chose = createProgress(memoryStorage()); chose.floor = 'v3'; assert.ok(!chose.isNew, 'a player who chose a floor is taken for new');
  // saved before floors could be chosen: chambers done, no floor
  const old = memoryStorage(); old.setItem('thot.v1', JSON.stringify({ gold: 40, done: { add: true } }));
  assert.ok(!createProgress(old).isNew, 'a player with finished chambers is taken for new');
}
// Every floor has unique rooms, and a trial that reaches back to earlier floors.
{
  const ids = LEVELS.flatMap(l => rooms(l).map(c => c.id)).filter(id => id != 'vault');
  assert.equal(new Set(ids).size, ids.length, 'two rooms share an id, so one would be marked done by the other');
  assert.equal(LEVELS.length, 6);
  for (const l of LEVELS) assert.ok(l.side.length && l.hall && l.prize && l.chambers.every(c => c.skill), `${l.id}: incomplete floor`);
}

// ---- Stars, and taking up a room where it was left ----
{
  let t = 50 * DAY;
  const pr = createProgress(memoryStorage(), () => t), room = { id: 'clock', skill: 'clock' };
  assert.equal(pr.stars(room), 0);
  pr.finish('clock', 2, 4); assert.equal(pr.stars(room), 1, 'half right at the first try is one star');
  pr.finish('clock', 4, 5); assert.equal(pr.stars(room), 2, 'four of five right at the first try is two stars');
  pr.finish('clock', 1, 4); assert.equal(pr.stars(room), 2, 'a worse run took a star away');
  // Four clean doors in one sitting once counted as four reviews: the skill was "known" for three weeks after ten minutes,
  // the memory room never asked for it, and the third star came the same day.
  for (let i = 0; i < 4; i++) pr.record('clock', true);
  assert.equal(pr.stars(room), 2, 'the third star was given on the day the chamber was first played');
  t += DAY; assert.deepEqual(pr.due(), ['clock'], 'a skill practised in one sitting is not asked for the next day');
  pr.record('clock', true); assert.equal(pr.stars(room), 3, 'right in the memory room a day later did not give the third star');
  pr.record('clock', false); assert.equal(pr.stars(room), 3, 'a star once won was lost');
  // the other way to the third star: the room played well again on a later day
  pr.finish('area', 4, 4); assert.equal(pr.stars({ id: 'area', skill: 'area' }), 2);
  t += DAY; pr.finish('area', 4, 5); assert.equal(pr.stars({ id: 'area', skill: 'area' }), 3);
  // a room left half way is taken up at its obstacle for a day, and its lesson is not played again
  pr.mark('mean', 2, { clean: 1, total: 2 });
  assert.deepEqual([pr.left('mean').door, pr.left('mean').clean], [2, 1]);
  t += DAY; assert.equal(pr.left('mean'), null, 'a room left yesterday is taken up half way, with the lesson forgotten');
  pr.mark('mean', 2, { clean: 1, total: 2 }); pr.finish('mean', 3, 4); assert.equal(pr.left('mean'), null, 'a finished room is still taken up half way');
  const c = LEVELS[2].chambers[5], rest = resumed(c.script, 3);
  assert.deepEqual(rest.map(x => x[0]), ['doors', 'gate', 'climb']);
  assert.deepEqual([rest[0][1].tasks.length, wayOf(rest).length, rest[0][1].from], [1, 1, 3]);
  assert.equal(wayOf(c.script).length, 4, 'taking up a room changed the room itself');
}

// ---- Saved state: this browser, and the player's account ----
{
  const box = init => { const m = { ...init }; return { m, getItem: k => m[k] ?? null, setItem: (k, v) => { m[k] = String(v); } }; };
  const account = (docs = {}, wait = 0) => ({ docs, use: async name => name == 'user' ? { id: async () => 'u1' } : {
    collection: path => ({ doc: k => ({ get: async () => { await new Promise(r => setTimeout(r, wait)); return { data: () => docs[`${path}/${k}`] }; }, set: async d => { docs[`${path}/${k}`] = d; } }) }) } });
  const settle = () => new Promise(r => setTimeout(r, 20)), DOC = 'data/users/u1/thot-v1', M = { 'thot.v1': mergeProgress }, J = JSON.stringify, P = JSON.parse;
  const played = { gold: 412, done: { add: true, sub: true }, skills: { add: { box: 1, due: 9, hist: [1, 1], seen: 5, kept: true } }, runs: { add: { first: 3, best: 1 } }, at: {}, floor: null };
  const empty = { gold: 0, done: {}, skills: {}, runs: {}, at: {}, floor: 'v3' };
  // nothing but the browser: it works as before
  { const b = box({ 'thot.v1': J(played) }), s = createStore(b, M, undefined); await s.ready; assert.deepEqual(P(s.getItem('thot.v1')), played); s.setItem('thot.v1', J(empty)); assert.equal(b.m['thot.v1'], J(empty)); }
  // a new device: the account's copy is what the game starts from
  { const far = account({ [DOC]: { json: J(played) } }), b = box(), s = createStore(b, M, far); await s.ready;
    assert.equal(P(s.getItem('thot.v1')).gold, 412, 'progress saved with the account did not reach another device'); assert.equal(P(b.m['thot.v1']).gold, 412); }
  // A device with nothing on it once saved its empty copy to the account, and the device with all the progress took that copy
  // for the newer one: 412 gold and every finished chamber were gone. Both ways round, what was won must survive.
  for (const [here, there] of [[played, empty], [empty, played]]) {
    const far = account({ [DOC]: { json: J(there), t: Date.now() + 1e6 } }), b = box({ 'thot.v1': J(here) }), s = createStore(b, M, far); await s.ready; await settle();
    for (const got of [P(s.getItem('thot.v1')), P(b.m['thot.v1']), P(far.docs[DOC].json)]) {
      assert.equal(got.gold, 412, 'a copy without progress replaced the one that had it'); assert.ok(got.done.add && got.done.sub && got.skills.add.kept && got.runs.add.best == 1, 'finished chambers or stars were lost when two copies met');
    }
    assert.equal(P(s.getItem('thot.v1')).floor, 'v3');
  }
  // a save goes to the account
  { const far = account(), s = createStore(box(), M, far); await s.ready; s.setItem('thot.v1', J(played)); await settle(); assert.equal(P(far.docs[DOC].json).gold, 412, 'a save did not reach the account'); }
  // the account answers only after the game has started on what this browser had: its copy must survive the saves made here
  { const far = account({ [DOC]: { json: J(played) } }, 40), b = box({ 'thot.v1': J(empty) }), s = createStore(b, M, far, 5); await s.ready;
    assert.equal(P(s.getItem('thot.v1')).gold, 0, 'the game waited longer than it was told to');
    s.setItem('thot.v1', J({ ...empty, gold: 3 })); await new Promise(r => setTimeout(r, 80)); s.setItem('thot.v1', J({ ...empty, gold: 4 })); await settle();
    for (const got of [P(b.m['thot.v1']), P(far.docs[DOC].json)]) assert.ok(got.gold == 412 && got.done.add, 'progress in the account was overwritten by a game that started before it arrived'); }
  // signed out, or no database, or a database that fails: the browser alone, without an error
  { const s = createStore(box({ 'thot.v1': J(played) }), M, { use: async () => null }); await s.ready; assert.equal(P(s.getItem('thot.v1')).gold, 412); s.setItem('thot.v1', J(empty)); }
  { const s = createStore(null, M, { use: async () => { throw new Error('down'); } }); await s.ready; s.setItem('thot.v1', J(played)); assert.equal(P(s.getItem('thot.v1')).gold, 412); }
  // the wall of the table merges fact by fact
  assert.deepEqual(mergeFacts({ '6x7': { box: 2, due: 5 }, '2x2': { box: 1, due: 9 } }, { '6x7': { box: 0, due: 0 }, '2x2': { box: 1, due: 12 }, '3x3': { box: 3, due: 1 } }), { '6x7': { box: 2, due: 5 }, '2x2': { box: 1, due: 12 }, '3x3': { box: 3, due: 1 } });
}
console.log('ok');
