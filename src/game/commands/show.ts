import { linear } from '../../engine/clock.ts';
import { WALLX } from '../../engine/scene.ts';
import { make } from '../../math/index.ts';
import type { Game } from '../context.ts';
import { command } from '../director.ts';
import { demo } from '../tasks.ts';
import { travel } from './moves.ts';

const BEFORE_WALL = 250; // where the player stands to read it

async function wakeThot({ scene, clock, audio }: Game): Promise<void> {
  const fx = scene.fx;
  if (scene.awake) return void clock.tween(fx, 'scribe', 1, 600);

  await clock.wait(600);
  audio.music('travel');
  audio.sfx.wake();
  scene.quake(0.4);
  fx.scribe = 1;
  clock.tween(fx, 'wall', 0.6, 2400);
  await clock.tween(fx, 'trace', 1, 2700, linear);

  audio.sfx.chime();
  await clock.tween(fx, 'eye', 1, 700);

  audio.music('calm');
  scene.awake = true;
}

command('show', async (ctx: Game, { problem, intro }) => {
  const { scene, screen } = ctx;

  screen.say(scene.awake ? 'Thot väntar vid väggen.' : 'Någon har ristat tecken i väggen längre in.');
  await travel(ctx, WALLX - BEFORE_WALL);
  scene.lookAtWall();
  await wakeThot(ctx);

  ctx.flags.taught = true;
  await demo(ctx, make(...problem), intro);
});
