import type { Obstacle } from '../../engine/types.ts';
import { gen } from '../../math/index.ts';
import type { Problem } from '../../math/types.ts';
import type { Game, Run } from '../context.ts';
import { command } from '../director.ts';
import { OBSTACLES, type ObstacleRule } from '../obstacles.ts';
import { guided, solo } from '../tasks.ts';
import type { Task } from '../types.ts';
import { coins, kindle, travel, TURQUOISE } from './moves.ts';

const BEFORE = 125; // where the player stands to work an obstacle
const NUMBERS = /\d+(?:\s\d{3})*/g; // thousands stand apart: 12 500

const numbersIn = (text: string): number[] => (text.match(NUMBERS) ?? []).map(n => +n.replace(/\s/g, ''));

// The task of obstacle i, at the level the player has earned by then. It is settled before the obstacle comes into
// view: in a chamber of numerals its signs say the numbers of its task.
function settle(ctx: Game, tasks: readonly Task[], i: number): Problem {
  const [skill, level = 0] = tasks[i];
  const p = gen(skill, level + ctx.run.bias);

  if (ctx.chamber?.numerals) ctx.scene.doors[i].numbers = numbersIn(p.text);
  return p;
}

// What is said as an obstacle's task is given: more at the first of its kind in the room.
function greeting(ctx: Game, rule: ObstacleRule, fresh: boolean, first: boolean): string {
  if (!fresh) return rule.again ?? 'En försegling till.';

  const arrows = first && !ctx.screen.touch;
  return rule.meet + (arrows ? ' Pilarna flyttar mellan rutorna.' : '');
}

// Two clean ones in a row make the numbers harder; one that took more than one retry makes them easier.
function adapt(run: Run, misses: number): void {
  run.streak = misses ? 0 : run.streak + 1;
  run.bias = misses > 1 ? -1 : run.streak >= 2 ? 1 : 0;
}

// The seal breaks in gold, and the obstacle gives way in the manner of its kind.
async function unseal(ctx: Game, d: Obstacle): Promise<void> {
  const { clock, audio } = ctx;
  await kindle(ctx, d);

  audio.music('travel');
  clock.tween(d, 'seal', 0, 500);
  d.gold = 1;
  clock.tween(d, 'gold', 0, 2600);
  await OBSTACLES[d.kind].open(ctx, d);
}

// The key to the gate flies from the last obstacle to its place on screen.
function winKey({ scene, screen, audio }: Game, x: number, y: number): void {
  scene.fly(x, y, ...screen.keyAt(), TURQUOISE, 7, 0.8).then(() => {
    screen.key(true);
    audio.sfx.key();
  });
}

// One sealed obstacle per task; `from` is how many were already won on an earlier visit. One that took more than one
// retry, or put the torches out, is followed by a problem worked together.
command('doors', async (ctx: Game, { tasks, from = 0 }) => {
  const { scene, clock, screen, progress, run } = ctx;
  screen.say(from ? 'Du fortsätter där du slutade. Följ ljuset.' : 'Nu är det din tur. Följ ljuset.');

  let together = false;
  let problem = settle(ctx, tasks, 0);
  const met = new Set<ObstacleRule>();

  for (let i = 0; i < tasks.length; i++) {
    const [skill, level = 0] = tasks[i];
    const d = scene.doors[i];
    const last = i == tasks.length - 1;
    const rule = OBSTACLES[d.kind];
    const fresh = !met.has(rule);
    run.door = i + 1;
    met.add(rule);

    clock.tween(d, 'seal', 1, 900);
    if (Math.abs(scene.torch.x - (d.x - BEFORE)) > 5) await travel(ctx, d.x - BEFORE);
    scene.look(scene.aim.x, 0, 1.08);
    await clock.wait(450);

    if (together) {
      screen.say('Vi tar ett tal tillsammans först.');
      await guided(ctx, gen(skill, level));
    }

    const intro = problem.intro ?? greeting(ctx, rule, fresh, !i);
    const { misses, dark } = await solo(ctx, problem, { intro });
    progress.record(skill, !misses);
    run.total++;
    if (!misses) run.clean++;
    if (ctx.chamber?.id) progress.mark(ctx.chamber.id, from + i + 1, run);
    adapt(run, misses);
    together = misses > 1 || dark;
    if (!last) problem = settle(ctx, tasks, i + 1);

    screen.say('Sigillet brister. ' + (last ? 'Något ligger gömt där bakom.' : rule.opened));
    const x = scene.sx(d.at);
    const y = scene.sy(-4);
    if (last) winKey(ctx, x, y);
    else coins(ctx, misses ? 6 : 12, x, y);

    await unseal(ctx, d);
    await clock.wait(last ? 900 : 300);
    await rule.cross?.(ctx, d);
  }
});
