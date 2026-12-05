// The two ways out through the open gate: a few steps up into the dark, or the whole flight into the next floor.
import { linear } from '../../engine/clock.ts';
import type { Ease } from '../../engine/types.ts';
import type { Game } from '../context.ts';
import { command } from '../director.ts';

const STEP_MS = 370;
const BEFORE_FOOT = 24; // where the stairs are met

// From the foot of the stairs up `n` steps and `past` beyond the last, one footfall a step.
async function tread({ scene, clock, audio }: Game, n: number, past = 0): Promise<void> {
  const { foot, head, steps } = scene.flight;
  const climb = scene.walkTo(foot + ((head - foot) * n) / steps + past, n * STEP_MS, linear);

  for (let i = 0; i < n; i++) {
    await clock.wait(STEP_MS);
    audio.sfx.foot(i);
  }
  await climb;
}

// nothing until half way
const late: Ease = t => Math.max(0, 2 * t - 1);

// The way out of a chamber: through the open gate and a few steps up, into the dark where the map waits.
command('climb', async (ctx: Game, { steps = 6 }) => {
  const { scene, clock, screen, audio } = ctx;

  screen.say('');
  await scene.walkTo(scene.flight.foot - BEFORE_FOOT);

  scene.fx.dusk = 1;
  clock.tween(scene.fx, 'veil', 1, steps * STEP_MS, late);
  await tread(ctx, steps);
  audio.music('calm');
});

// The way up when a floor is done: through the open gate, up the stairs, into the light of the next floor.
command('ascend', async (ctx: Game) => {
  const { scene, clock, screen, audio } = ctx;
  const { foot, steps, door } = scene.flight;

  screen.say(`Trappan leder upp till ${ctx.above?.hall ?? 'nästa våning'}.`);
  audio.music('travel');
  await scene.walkTo(foot - BEFORE_FOOT);

  audio.sfx.ascend((steps * STEP_MS) / 7);
  clock.tween(scene.fx, 'summit', 1, steps * STEP_MS, linear);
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
