import { gen } from '../../math/index.ts';
import type { Game } from '../context.ts';
import { command } from '../director.ts';
import { guided } from '../tasks.ts';

command('guide', async (ctx: Game, { skill, level = 0 }) => {
  const { scene, clock, screen } = ctx;

  screen.say('Nu räknar vi ett tal tillsammans.');
  await guided(ctx, gen(skill, level));

  clock.tween(scene.fx, 'scribe', 0.2, 900);
  clock.tween(scene.fx, 'wall', 0, 900);
});
