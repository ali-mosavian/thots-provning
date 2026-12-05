// The steps a chamber script can ask for. Each one is a short scene: it moves the torch,
// lets Thot speak and hands problems to the task modes. Add a step by registering a new command.
import { command } from './director.js';
import { demo, guided, solo } from './tasks.js';
import { gen, make } from '../math/index.js';
import { linear } from '../engine/clock.js';
import { OBSTACLES } from './obstacles.js';
import { WALLX } from '../engine/scene.js';

const GOLD = 'rgba(255,205,110,', TURQ = 'rgba(95,224,207,';
const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);

async function travel(ctx, x) { ctx.audio.music('travel'); await ctx.scene.walkTo(x); ctx.audio.music('calm'); }

function coins({ scene, screen, audio, progress }, n, x, y) {
  const [tx, ty] = screen.goldAt();
  return Promise.all(Array.from({ length: n }, (_, i) => scene.fly(x, y, tx, ty, GOLD, 4, .5 + i * .07)
    .then(() => { progress.addGold(1); screen.gold(progress.gold, true); audio.sfx.coin(); })));
}

async function wakeThot({ scene, clock, audio }) {
  const fx = scene.fx;
  if (scene.awake) return void clock.tween(fx, 'scribe', 1, 600);
  await clock.wait(600);
  audio.music('travel'); audio.sfx.wake(); scene.quake(.4); fx.scribe = 1; clock.tween(fx, 'wall', .6, 2400);
  await clock.tween(fx, 'trace', 1, 2700, linear);
  audio.sfx.chime();
  await clock.tween(fx, 'eye', 1, 700);
  audio.music('calm'); scene.awake = true;
}

// Dead wall torches catch when their obstacle is won: a held breath with no music, then fire.
async function kindle({ clock, audio }, d) {
  if (d.fire == 1) return;
  audio.music('still'); await clock.wait(900);
  audio.sfx.ignite(); clock.tween(d, 'fire', 1, 1500);
}

// The seal breaks in gold, and the obstacle gives way in the manner of its kind.
async function unseal(ctx, d) {
  const { clock, audio } = ctx;
  await kindle(ctx, d);
  audio.music('travel'); clock.tween(d, 'seal', 0, 500); d.gold = 1; clock.tween(d, 'gold', 0, 2600);
  await OBSTACLES[d.kind].open(ctx, d);
}

// Minnesrummet: once per visit, a few mixed problems from skills whose review is due.
command('memory', async ctx => {
  const { screen, progress, clock, scene } = ctx;
  if (ctx.visit.remembered) return;
  ctx.visit.remembered = true;
  const due = shuffle(progress.due().slice(0, 4));
  if (!due.length) return;
  screen.say('Minnesrummet. Thot frågar om det du har lärt dig förut.');
  await ctx.next();
  let clean = 0;
  for (const skill of due) {
    const r = await solo(ctx, gen(skill, 1), { intro: 'Minns du den här?' });
    progress.record(skill, !r.misses); clean += !r.misses;
  }
  coins(ctx, 3 * clean, scene.sx(scene.torch.x), scene.sy(0));
  screen.say(clean == due.length ? 'Minnet håller. Vi går vidare.' : 'Det som var svårt kommer tillbaka i morgon.');
  await clock.wait(1800);
});

// Förkunskapsdörren: solved cleanly without help, the lesson is skipped.
command('pretest', async (ctx, { skill, level = 1, count = 2 }) => {
  const { screen, clock } = ctx;
  screen.say('Thot vill se vad du redan kan. Räkna utan hjälp.');
  await ctx.next();
  for (let i = 0; i < count; i++) {
    const r = await solo(ctx, gen(skill, level), { intro: i ? 'En till.' : 'Kan du den här?', stopOnMiss: true });
    if (r.misses) { screen.say('Den här metoden visar Thot dig.'); return clock.wait(1500); }
  }
  ctx.flags.knows = true;
  screen.say('Du kan det här redan. Thot hoppar över visningen.');
  await clock.wait(1900);
});

command('show', async (ctx, { problem, intro }) => {
  const { scene, screen } = ctx;
  screen.say(scene.awake ? 'Thot väntar vid väggen.' : 'Någon har ristat tecken i väggen längre in.');
  await travel(ctx, WALLX - 250);
  scene.lookAtWall();
  await wakeThot(ctx);
  ctx.flags.taught = true;
  await demo(ctx, make(...problem), intro);
});

command('guide', async (ctx, { skill, level = 0 }) => {
  const { scene, clock, screen } = ctx;
  screen.say('Nu räknar vi ett tal tillsammans.');
  await guided(ctx, gen(skill, level));
  clock.tween(scene.fx, 'scribe', .2, 900); clock.tween(scene.fx, 'wall', 0, 900);
});

// One sealed obstacle per task; `from` is how many were already won on an earlier visit. Two clean ones in a row make the numbers harder; one that
// took more than one retry is followed by a problem worked together. In a chamber of numerals an obstacle's signs say
// the numbers of its task.
command('doors', async (ctx, { tasks, from = 0 }) => {
  const { scene, clock, screen, audio, progress, run } = ctx;
  screen.say(from ? 'Du fortsätter där du slutade. Följ ljuset.' : 'Nu är det din tur. Följ ljuset.');
  let together = false;
  const met = new Set();
  // The task of obstacle i, at the level the player has earned by then. It is settled before the obstacle comes into view.
  const settle = i => {
    const [skill, level = 0] = tasks[i], p = gen(skill, level + run.bias);
    if (ctx.chamber?.numerals) scene.doors[i].numbers = (p.text.match(/\d+(?:\s\d{3})*/g) ?? []).map(n => +n.replace(/\s/g, ''));
    return p;
  };
  for (let i = 0, p = settle(0); i < tasks.length; i++) {
    const [skill, level = 0] = tasks[i], d = scene.doors[i], last = i == tasks.length - 1, kind = OBSTACLES[d.kind], fresh = !met.has(kind);
    run.door = i + 1; met.add(kind);
    clock.tween(d, 'seal', 1, 900);
    if (Math.abs(scene.torch.x - (d.x - 125)) > 5) await travel(ctx, d.x - 125);
    scene.look(scene.aim.x, 0, 1.08);
    await clock.wait(450);
    if (together) { screen.say('Vi tar ett tal tillsammans först.'); await guided(ctx, gen(skill, level)); }
    const r = await solo(ctx, p, { intro: p.intro ?? (fresh ? kind.meet + (!i && !screen.touch ? ' Pilarna flyttar mellan rutorna.' : '') : kind.again ?? 'En försegling till.') });
    progress.record(skill, !r.misses);
    run.total++; run.clean += !r.misses;
    if (ctx.chamber.id) progress.mark(ctx.chamber.id, from + i + 1, run);
    run.streak = r.misses ? 0 : run.streak + 1;
    run.bias = r.misses > 1 ? -1 : run.streak >= 2 ? 1 : 0;
    together = r.misses > 1 || r.dark;
    if (!last) p = settle(i + 1);
    screen.say('Sigillet brister. ' + (last ? 'Något ligger gömt där bakom.' : kind.opened));
    const x = scene.sx(d.at), y = scene.sy(-4);
    if (last) scene.fly(x, y, ...screen.keyAt(), TURQ, 7, .8).then(() => { screen.key(true); audio.sfx.key(); });
    else coins(ctx, r.misses ? 6 : 12, x, y);
    await unseal(ctx, d);
    await clock.wait(last ? 900 : 300);
    await kind.cross?.(ctx, d);
  }
});

const PACE = 370;   // ms a step
// From the foot of the stairs up `n` steps and `past` beyond the last, one footfall a step.
async function tread({ scene, clock, audio }, n, past = 0) {
  const { foot, head, steps } = scene.flight;
  const climb = scene.walkTo(foot + (head - foot) * n / steps + past, n * PACE, linear);
  for (let i = 0; i < n; i++) { await clock.wait(PACE); audio.sfx.foot(i); }
  await climb;
}
const late = t => Math.max(0, 2 * t - 1);   // nothing until half way

// The way out of a chamber: through the open gate and a few steps up, into the dark where the map waits.
command('climb', async (ctx, { steps = 6 }) => {
  const { scene, clock, screen, audio } = ctx;
  screen.say('');
  await scene.walkTo(scene.flight.foot - 24);
  scene.fx.dusk = 1;
  clock.tween(scene.fx, 'veil', 1, steps * PACE, late);
  await tread(ctx, steps);
  audio.music('calm');
});

// The way up when a floor is done: through the open gate, up the stairs, into the light of the next floor.
command('ascend', async ctx => {
  const { scene, clock, screen, audio } = ctx, { foot, steps, door } = scene.flight;
  screen.say(`Trappan leder upp till ${ctx.above?.hall ?? 'nästa våning'}.`);
  audio.music('travel');
  await scene.walkTo(foot - 24);
  audio.sfx.ascend(steps * PACE / 7);
  clock.tween(scene.fx, 'summit', 1, steps * PACE, linear);
  await tread(ctx, steps, 40);
  screen.say('');
  scene.look(door.x - 40, door.y, 1.14);
  audio.sfx.chime();
  clock.tween(scene.fx, 'veil', 1, 2600);
  await scene.walkTo(door.x, 2400);
  await clock.wait(700);
  await clock.tween(scene.fx, 'dusk', 1, 1500);
  audio.music('calm');
});

command('gate', async ctx => {
  const { scene, clock, screen, audio } = ctx, gate = scene.gate;
  screen.say('Nyckeln passar i porten längst in.');
  clock.tween(gate, 'seal', 1, 900);
  await travel(ctx, gate.x - 190);
  scene.look(gate.x - 60, 0, 1.04);
  await clock.wait(500);
  await scene.fly(...screen.keyAt(), scene.sx(gate.x), scene.sy(-4), TURQ, 7);
  screen.key(false); audio.sfx.chime();
  clock.tween(gate, 'seal', 0, 600);
  await clock.tween(gate, 'ink', 1, 1900);
  await clock.wait(300);
  await kindle(ctx, gate);
  audio.music('travel'); audio.sfx.rumble(3.6); scene.quake(1.3); clock.tween(scene.fx, 'beyond', 1, 3600);
  screen.say('Porten öppnas.');
  await clock.tween(gate, 'o', 1, 3600);
  await clock.wait(900);
  ctx.progress.finish(ctx.chamber.id, ctx.run.clean, ctx.run.total);
});
