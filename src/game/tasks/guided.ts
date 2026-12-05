// A problem worked together: Thot asks for one box at a time, and gives the step away at a wrong digit.
import { chain } from '../../math/core.ts';
import type { Cell, Problem } from '../../math/types.ts';
import type { Game } from '../context.ts';
import { cellsOf, count, GLOW_STAGGER, lower, raise, stepOf } from './tablet.ts';

export async function guided(ctx: Game, p: Problem): Promise<void> {
  const { clock, audio, screen, slab } = ctx;

  for (const q of chain(p)) {
    raise(ctx, q);
    await clock.wait(700);

    for (const cell of cellsOf(q)) {
      slab.select(cell.id);
      slab.focus(cell.col);
      screen.say(cell.ask);
      // the picture of the step stays beside the work while it is done together; alone, it is gone
      if (!count(ctx, q)) screen.picture(stepOf(q, cell.id)?.pic ?? q.pic);

      await written(ctx, q, cell);
      await clock.wait(350);
    }

    slab.select(null);
    slab.focus(null);
    slab.flag(q.order, 'ok', GLOW_STAGGER);
    audio.sfx.chime();
    await clock.wait(500);

    screen.say(`Bra! ${q.result}.`);
    await clock.wait(1700);
    await lower(ctx);
  }
}

// Resolves once the right digit stands in the box.
function written(ctx: Game, q: Problem, cell: Cell): Promise<void> {
  const { audio, screen, slab } = ctx;

  return new Promise(done => {
    const stop = ctx.listen('digit', digit => {
      if (digit === String(cell.v)) {
        stop();
        slab.set(cell.id, digit);
        audio.sfx.carve();
        count(ctx, q);
        done();
      } else {
        audio.sfx.thud();
        slab.flag([cell.id], 'bad');
        screen.say(cell.hint, true);
      }
    });
  });
}
