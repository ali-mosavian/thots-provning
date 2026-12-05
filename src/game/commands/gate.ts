import type { Game } from '../context.ts';
import { command } from '../director.ts';
import { kindle, travel, TURQUOISE } from './moves.ts';

const OPEN_MS = 3600;

command('gate', async (ctx: Game) => {
  const { scene, clock, screen, audio } = ctx;
  const gate = scene.gate;

  screen.say('Nyckeln passar i porten längst in.');
  clock.tween(gate, 'seal', 1, 900);
  await travel(ctx, gate.x - 190);
  scene.look(gate.x - 60, 0, 1.04);
  await clock.wait(500);

  await scene.fly(...screen.keyAt(), scene.sx(gate.x), scene.sy(-4), TURQUOISE, 7);
  screen.key(false);
  audio.sfx.chime();
  clock.tween(gate, 'seal', 0, 600);
  await clock.tween(gate, 'ink', 1, 1900);
  await clock.wait(300);
  await kindle(ctx, gate);

  audio.music('travel');
  audio.sfx.rumble(OPEN_MS / 1000);
  scene.quake(1.3);
  clock.tween(scene.fx, 'beyond', 1, OPEN_MS);
  screen.say('Porten öppnas.');
  await clock.tween(gate, 'o', 1, OPEN_MS);
  await clock.wait(900);

  // a scene watched on its own has no id, and nothing to finish
  if (ctx.chamber?.id) ctx.progress.finish(ctx.chamber.id, ctx.run.clean, ctx.run.total);
});
