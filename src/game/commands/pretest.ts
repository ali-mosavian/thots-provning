import { gen } from '../../math/index.ts';
import type { Game } from '../context.ts';
import { command } from '../director.ts';
import { solo } from '../tasks.ts';

// Förkunskapsdörren: solved cleanly without help, the lesson is skipped.
command('pretest', async (ctx: Game, { skill, level = 1, count = 2 }) => {
  const { screen, clock } = ctx;

  screen.say('Thot vill se vad du redan kan. Räkna utan hjälp.');
  await ctx.next();

  for (let i = 0; i < count; i++) {
    const intro = i ? 'En till.' : 'Kan du den här?';
    const { misses } = await solo(ctx, gen(skill, level), { intro, stopOnMiss: true });

    if (misses) {
      screen.say('Den här metoden visar Thot dig.');
      return clock.wait(1500);
    }
  }

  ctx.flags.knows = true;
  screen.say('Du kan det här redan. Thot hoppar över visningen.');
  await clock.wait(1900);
});
