// The three ways a problem is met: Thot shows it on the wall, you work it together on the tablet,
// or the player solves it alone. Each takes any problem from any method.
import { chain, wrongIds } from '../math/core.js';

const raise = (ctx, q) => { ctx.slab.show(q); ctx.screen.input(true); ctx.audio.music('solve'); ctx.fitTablet(); };
const lower = async ctx => { ctx.screen.input(false); ctx.screen.picture(null); ctx.audio.music('calm'); await ctx.clock.wait(600); };
// In a chamber of numerals the column being worked is counted out in signs beside the tablet: as it stands before its
// digit is written, and regrouped after. `step` is the column to show; without one, the column of the selected cell.
const stepOf = (q, id) => q.steps.find(s => s.cells.some(c => c.id == id));
function count(ctx, q, step = stepOf(q, ctx.slab.sel), done = step && ctx.slab.vals['r' + step.col] != null) {
  const counted = !!(ctx.chamber?.numerals && step?.count);
  if (counted) ctx.screen.picture({ kind: 'count', ...step.count, done });
  return counted;
}
const cellsOf = q => q.steps.flatMap(s => s.cells);

export async function demo(ctx, p, intro) {
  for (const q of chain(p)) await (q.layout.own ? onTablet : onWall)(ctx, q, q === p ? intro : `Sedan räknar jag vidare med svaret: ${q.text}.`);
  ctx.screen.picture(null);
}

async function onWall(ctx, q, words) {
  const { scene, clock, audio, screen, wall } = ctx, board = wall.board;
  wall.open(q); screen.picture(q.pic); screen.say(words);
  await clock.wait(500);
  for (const c of board.shown()) { scene.beamTo(c); await clock.wait(190); c.classList.add('new'); audio.sfx.carve(); }
  board.rules().forEach(r => r.classList.add('new'));
  clock.tween(scene.fx, 'wall', 1, 800);
  await ctx.next();
  for (const s of q.steps) {
    board.focus(s.col); board.ring(s.col); screen.say(s.say); if (s.pic) screen.picture(s.pic);
    for (const c of s.cells) { scene.beamTo(board.cell(c.id)); await clock.wait(280); board.set(c.id, c.v); audio.sfx.step(); }
    await ctx.next();
  }
  board.focus(null); board.ring(); screen.say(`${q.result}.`);
  await ctx.next();
  clock.tween(scene.fx, 'wall', .25, 700);
  await wall.close();
}

// The wall has room for a sum, not for a sentence or a drawing. Such a task Thot works on the player's own tablet, with no keys up.
async function onTablet(ctx, q, words) {
  const { clock, audio, screen, slab } = ctx;
  slab.show(q); screen.tablet(true); ctx.fitTablet(); screen.picture(q.pic); screen.say(words);
  await ctx.next();
  for (const s of q.steps) {
    slab.focus(s.col); screen.say(s.say); screen.picture(s.pic ?? q.pic);
    for (const c of s.cells) { await clock.wait(280); slab.set(c.id, c.v); audio.sfx.step(); }
    await ctx.next();
  }
  slab.focus(null); slab.flag(q.order, 'ok', 90); screen.say(`${q.result}.`);
  await ctx.next();
  screen.tablet(false); screen.picture(null);
  await clock.wait(600);
}

export async function guided(ctx, p) {
  const { clock, audio, screen, slab } = ctx;
  for (const q of chain(p)) {
    raise(ctx, q);
    await clock.wait(700);
    for (const c of cellsOf(q)) {
      slab.select(c.id); slab.focus(c.col); screen.say(c.ask);
      // the picture of the step stays beside the work while it is done together; alone, it is gone
      if (!count(ctx, q)) screen.picture(stepOf(q, c.id).pic ?? q.pic);
      await new Promise(done => {
        const stop = ctx.listen('digit', d => {
          if (d === String(c.v)) { stop(); slab.set(c.id, d); audio.sfx.carve(); count(ctx, q); done(); }
          else { audio.sfx.thud(); slab.flag([c.id], 'bad'); screen.say(c.hint, true); }
        });
      });
      await clock.wait(350);
    }
    slab.select(null); slab.focus(null); slab.flag(q.order, 'ok', 90); audio.sfx.chime();
    await clock.wait(500);
    screen.say(`Bra! ${q.result}.`);
    await clock.wait(1700);
    await lower(ctx);
  }
}

// Returns how many checks failed and whether the torches went out. With stopOnMiss the first
// failed check ends the task, which is how Thot finds out what the player does not know yet.
export async function solo(ctx, p, opts = {}) {
  let misses = 0, dark = false;
  for (const q of chain(p)) {
    const r = await solveOne(ctx, q, q === p ? opts.intro ?? '' : p.thenSay ?? 'Räkna vidare med svaret.', opts);
    misses += r.misses; dark ||= r.dark;
    if (r.gaveUp) break;
  }
  return { misses, dark };
}

async function solveOne(ctx, q, intro, { stopOnMiss }) {
  const { clock, audio, screen, slab } = ctx;
  let misses = 0, dark = false, gaveUp = false, busy = false, turn = 0;
  const recount = () => { turn++; count(ctx, q); };
  raise(ctx, q); screen.say(intro); slab.select(q.order[0]); recount();
  await new Promise(done => {
    const stops = [
      ctx.listen('digit', d => {
        if (busy || !slab.sel) return;
        const written = stepOf(q, slab.sel), mine = ++turn;
        slab.set(slab.sel, d); audio.sfx.carve();
        const next = q.order.find(id => slab.vals[id] == null);
        if (next) slab.select(next); else { busy = true; slab.select(null); clock.wait(480).then(check); }
        // what became of the column just written is shown for a moment before the next column is counted out
        count(ctx, q, written); clock.wait(1900).then(() => { if (mine == turn) count(ctx, q); });
      }),
      ctx.listen('erase', () => {
        if (busy || !slab.sel) return;
        if (slab.vals[slab.sel] != null) { slab.clear(slab.sel); return recount(); }
        const i = q.order.indexOf(slab.sel);
        if (i > 0) { slab.select(q.order[i - 1]); slab.clear(slab.sel); recount(); }
      }),
      ctx.listen('move', dir => { const to = !busy && slab.neighbor(dir); if (to) { slab.select(to); recount(); } }),
      ctx.listen('pick', id => { if (!busy) { slab.select(id); recount(); } })];
    const finish = () => { stops.forEach(stop => stop()); done(); };
    async function check() {
      const wrong = wrongIds(q, slab.vals);
      if (!wrong.length) return finish();
      misses++; audio.sfx.thud(); slab.flag(wrong, 'bad');
      if (stopOnMiss) { gaveUp = true; await clock.wait(800); return finish(); }
      // the first miss names the mistake if it is a known one; after that the step itself is given, at the cost of a torch
      if (misses > 1) { ctx.loseTorch(); screen.say(cellsOf(q).find(c => c.id == wrong[0]).hint, true); }
      else screen.say(q.diagnose?.(slab.vals) ?? `Nästan. Titta på ${q.near?.(wrong[0]) ?? 'den markerade rutan'} en gång till.`, true);
      await clock.wait(800);
      slab.unflag(wrong, 'bad'); wrong.forEach(id => slab.clear(id));
      if (ctx.torchesOut()) { dark = true; await ctx.blackout(); }
      slab.select(wrong[0]); busy = false; recount();
    }
  });
  if (!gaveUp) { slab.flag(q.order, 'ok', 90); audio.sfx.chime(); await clock.wait(1150); }
  await lower(ctx);
  return { misses, dark, gaveUp };
}
