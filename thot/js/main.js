// Composition root: builds the parts, hands them to each other, and runs the visit:
// title, then the pyramid or the place last left, then one chamber script at a time.
import { createClock, clamp } from './engine/clock.js';
import { STRIDE } from './engine/scene.js';
import { createBus, bindInput } from './engine/input.js';
import { createAudio, MUSIC } from './engine/audio.js';
import { createScreen, stars } from './ui/screen.js';
import { createBoard } from './ui/board.js';
import { createWall } from './ui/wall.js';
import { createMap } from './ui/map.js';
import { createVault } from './ui/vault.js';
import { createProgress, mergeProgress, memoryStorage } from './game/progress.js';
import { createFacts, mergeFacts } from './game/facts.js';
import { runScript, wayOf, resumed } from './game/director.js';
import './game/commands.js';
import './game/vault.js';
import { LEVELS, rooms } from './levels/index.js';
import { createStore } from './engine/store.js';

// The words after # in the address, joined by hyphens: `3d` draws the floor in depth, a scene's name plays only that scene.
const asked = new Set(location.hash.slice(1).split('-'));
// Flat, unless the address asks for three dimensions and this device can draw them; the flat scene needs nothing.
async function createScene(parts) {
  if (asked.has('3d')) try { return Object.assign((await import('./engine/scene3d.js')).createScene(parts), { kind: '3d' }); } catch (e) { console.warn('3D-scenen startade inte, visar 2D.', e); }
  return Object.assign((await import('./engine/scene.js')).createScene(parts), { kind: '2d' });
}

const stage = document.querySelector('#stage');
const clock = createClock(), bus = createBus(), audio = createAudio(), screen = createScreen(stage);
const scene = await createScene({ stage, canvas: stage.querySelector('#cv'), clock, calm: matchMedia('(prefers-reduced-motion:reduce)').matches });
stage.classList.add(scene.kind == '3d' ? 'deep' : 'flat');
const slab = createBoard(screen.sheet, 'slab'), wall = createWall(screen.wall, scene, clock), map = createMap(screen.map, bus), vault = createVault(screen.vault);
// ?fresh starts without saved progress and saves nothing; ?mute starts with the sound off, as the tests do
const query = new URLSearchParams(location.search);
const storage = query.has('fresh') ? memoryStorage() : createStore((() => { try { return localStorage; } catch (e) { return null; } })(), { 'thot.v1': mergeProgress, 'thot.facts.v1': mergeFacts });
screen.loading(true); await storage.ready; screen.loading(false);
const progress = createProgress(storage), facts = createFacts(storage);
// The floor stood on: the one last chosen, and before any choice the chapter the class is working with.
const floor = () => LEVELS.find(l => l.id == progress.floor) ?? LEVELS[1];
const NEXT = ['Fyra av fem rätt direkt ger två stjärnor.', 'Den tredje stjärnan får du när du kan det här en annan dag.'];

const scope = new Set();   // the listeners of the run in progress, so that it can be abandoned
const setTorches = n => { ctx.run.torches = Math.max(0, n); screen.torches(ctx.run.torches); scene.setTorches(ctx.run.torches); };
const ctx = {
  clock, scene, audio, screen, slab, wall, vault, progress, facts,
  visit: {}, run: { torches: 3 }, flags: {}, chamber: null,
  listen(type, fn) { const off = bus.on(type, fn), stop = () => { off(); scope.delete(stop); }; scope.add(stop); return stop; },
  next(quiet) { screen.hint(!quiet); return new Promise(done => { const stop = ctx.listen('advance', () => { stop(); screen.hint(false); done(); }); }); },
  fitTablet() { const r = screen.room(); slab.fit(slab.problem.layout.dense ? Math.min(36, r.unit) : r.unit, r.w, r.h); scene.frameBeside(screen.slab.offsetWidth); },
  loseTorch() { setTorches(ctx.run.torches - 1); audio.sfx.out(); },
  torchesOut: () => ctx.run.torches <= 0,
  // there is no game over: Thot relights the torches
  async blackout() {
    screen.say('Facklorna har slocknat. Thot tänder dem igen.');
    await clock.tween(scene.torch, 'lit', .1, 900);
    await clock.wait(1500);
    setTorches(3); audio.sfx.ignite();
    await clock.tween(scene.torch, 'lit', 1, 1200);
  },
};

// Scenes that can be watched on their own: #trappan is the way up.
const PEEKS = {
  trappan: { title: 'Trappan', done: 'Trappan', explain: 'Så här slutar våningen när prövningen är klar.', script: [['ascend']],
    ready(s) { s.gate.o = 1; s.fx.beyond = 1; s.torch.x = s.torch.px = s.gate.x - 190; s.cam.x = s.aim.x = s.torch.x + 80; } },
};

async function play(chamber) {
  // a chamber left half way within the day goes on from the obstacle reached
  const at = chamber.id && progress.left(chamber.id), script = at ? resumed(chamber.script, at.door) : chamber.script;
  Object.assign(ctx, { chamber, flags: {}, run: { door: 0, streak: 0, bias: 0, torches: 3, clean: at?.clean ?? 0, total: at?.total ?? 0 } });
  const level = floor(), up = LEVELS[LEVELS.indexOf(level) + 1];
  ctx.above = up;
  if (chamber.id) progress.here = chamber.id;
  scene.build(wayOf(script), { dark: chamber.dark, hall: level.look, above: up?.look }); audio.hush(!!chamber.dark);
  chamber.ready?.(scene);
  setTorches(3); screen.key(false); screen.place(chamber.title); screen.back(true);
  await runScript(script, ctx);
  if (chamber.id) progress.here = null;
  audio.hush(false);
  screen.say(''); screen.back(false);
  const n = progress.stars(chamber), won = chamber == level.trial && up;
  screen.card(chamber.done ?? 'Kammaren är klar', chamber.explain + (won ? ` Där uppe väntar ${up.hall}. ${up.lure}` : ''), 'Till kartan', n ? `${stars(n)}<small>${NEXT[n - 1] ?? ''}</small>` : '');
  await ctx.next(true);
  // past a floor's trial the stairs lead up
  if (won) progress.floor = up.id;
  screen.reset(); ctx.chamber = null;
}
async function hub(view = 'map') {
  for (; ;) {
    const level = floor();
    // the map is always met at the foot of the floor, and every floor has its own light
    stage.dataset.floor = level.id; scene.build([], { hall: level.look }); screen.back(false); screen.place(level.name);
    if (view == 'floors') {
      const to = await map.floors(LEVELS, progress, level.id);
      if (to == 'report') await map.report(LEVELS, progress); else { progress.floor = to; view = 'map'; }
      continue;
    }
    const { gold, total, due } = facts.counts();
    const id = await map.choose(level, progress, { vault: due ? `${due} väntar` : `${gold} av ${total}` }, LEVELS[LEVELS.indexOf(level) + 1]);
    if (id == 'floors') view = 'floors'; else await play(rooms(level).find(c => c.id == id));
  }
}
// Leaving a chamber drops its listeners and timers; whatever was waiting on them never continues.
function abandon() {
  if (!ctx.chamber) return;
  scope.forEach(stop => stop()); clock.clear(); screen.reset(); wall.hide(); vault.hide(); audio.music('calm'); audio.hush(false);
  ctx.chamber = null; progress.here = null;
  hub();
}
async function start() {
  stage.dataset.floor = floor().id; scene.build([], { hall: floor().look }); fit(); screen.torches(3); screen.gold(progress.gold); screen.place(floor().name);
  requestAnimationFrame(frame);
  await ctx.next(true);
  audio.unlock(); audio.sfx.ignite(); screen.title(false);
  await clock.tween(scene.torch, 'lit', 1, 1700);
  const peek = PEEKS[[...asked].find(name => PEEKS[name])];
  // a player who closed the game inside a room is back in it; a new player first meets the pyramid, any other the floor last stood on
  const room = rooms(floor()).find(c => c.id == progress.here);
  if (peek ?? room) await play(peek ?? room);
  hub(progress.isNew ? 'floors' : 'map');
}

const tick = dt => { clock.tick(dt); scene.update(clock.t, dt); };
let last = 0;
function frame(now) { const dt = clamp(now / 1000 - last || .016, .001, 1); last = now / 1000; tick(dt); scene.render(clock.t); requestAnimationFrame(frame); }
function fit() { scene.resize(); if (screen.solving) ctx.fitTablet(); }

// a footfall for every stride on level ground; the stairs and the leaps sound their own
let strides = 0;
scene.onFrame(() => { const t = scene.torch, n = Math.floor(t.x / STRIDE); if (n != strides && Math.abs(t.vx) > 60 && !t.lift && !t.carried && t.x < scene.flight.foot) audio.sfx.pace(); strides = n; });

bindInput(stage, bus);
bus.on('sound', () => screen.sound(audio.toggle()));
if (query.has('mute')) screen.sound(audio.toggle());
bus.on('back', abandon);
addEventListener('resize', fit);
new ResizeObserver(fit).observe(stage);
// for tests and the console: the parts, and a way to step time without the display
window.__thot = { clock, scene, bus, audio, screen, slab, wall, map, vault, progress, facts, ctx, LEVELS, get level() { return floor(); }, MUSIC,
  async step(s) { for (let i = 0; i < s * 30; i++) { tick(1 / 30); for (let j = 0; j < 6; j++) await null; } } };
start();
