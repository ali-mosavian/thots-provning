import { gen } from '../../math/index.ts';
import type { Game } from '../context.ts';
import { command } from '../director.ts';
import { solo } from '../tasks.ts';
import { coins } from './moves.ts';

const MOST = 4; // skills asked about in one visit
const GOLD_EACH = 3;

const shuffle = <T>(items: readonly T[]): T[] =>
  items
    .map(item => [Math.random(), item] as const)
    .sort((a, b) => a[0] - b[0])
    .map(([, item]) => item);

// Minnesrummet: once per visit, a few mixed problems from skills whose review is due.
command('memory', async (ctx: Game) => {
  const { screen, progress, clock, scene } = ctx;
  if (ctx.visit.remembered) return;
  ctx.visit.remembered = true;

  const due = shuffle(progress.due().slice(0, MOST));
  if (!due.length) return;

  screen.say('Minnesrummet. Thot frågar om det du har lärt dig förut.');
  await ctx.next();

  let clean = 0;
  for (const skill of due) {
    const { misses } = await solo(ctx, gen(skill, 1), { intro: 'Minns du den här?' });
    progress.record(skill, !misses);
    if (!misses) clean++;
  }

  coins(ctx, GOLD_EACH * clean, scene.sx(scene.torch.x), scene.sy(0));
  screen.say(
    clean == due.length ? 'Minnet håller. Vi går vidare.' : 'Det som var svårt kommer tillbaka i morgon.',
  );
  await clock.wait(1800);
});
