// A problem solved alone on the tablet. Nothing is judged until every box is written; then the whole sheet is checked.
import { chain, wrongIds } from '../../math/core.ts';
import type { Direction } from '../../engine/types.ts';
import type { Problem } from '../../math/types.ts';
import type { Game } from '../context.ts';
import { cellsOf, count, GLOW_STAGGER, lower, raise, stepOf } from './tablet.ts';

const CHECK_AFTER = 480; // ms from the last digit to the verdict
const REGROUPED_FOR = 1900; // ms the column just written stays counted out
const FLAGGED_FOR = 800; // ms the wrong boxes stay marked

export interface SoloOptions {
  // what is said as the task is given
  intro?: string;
  stopOnMiss?: boolean;
}

export interface Solo {
  misses: number;
  dark: boolean;
}

interface Solved extends Solo {
  gaveUp: boolean;
}

// Returns how many checks failed and whether the torches went out. With stopOnMiss the first
// failed check ends the task, which is how Thot finds out what the player does not know yet.
export async function solo(ctx: Game, p: Problem, opts: SoloOptions = {}): Promise<Solo> {
  let misses = 0;
  let dark = false;

  for (const q of chain(p)) {
    const intro = q === p ? (opts.intro ?? '') : (p.thenSay ?? 'Räkna vidare med svaret.');
    const solved = await solveOne(ctx, q, intro, opts.stopOnMiss);

    misses += solved.misses;
    dark ||= solved.dark;
    if (solved.gaveUp) break;
  }
  return { misses, dark };
}

async function solveOne(ctx: Game, q: Problem, intro: string, stopOnMiss?: boolean): Promise<Solved> {
  const { clock, audio, screen, slab } = ctx;

  raise(ctx, q);
  screen.say(intro);
  slab.select(q.order[0]);

  const solved = await attempt(ctx, q, stopOnMiss);

  if (!solved.gaveUp) {
    slab.flag(q.order, 'ok', GLOW_STAGGER);
    audio.sfx.chime();
    await clock.wait(1150);
  }
  await lower(ctx);
  return solved;
}

// The player writes, erases and moves about the sheet until a check finds nothing wrong, or the task is given up.
function attempt(ctx: Game, q: Problem, stopOnMiss?: boolean): Promise<Solved> {
  const { clock, audio, screen, slab } = ctx;
  const solved: Solved = { misses: 0, dark: false, gaveUp: false };

  let busy = false; // the sheet is being checked: nothing can be written
  let turn = 0; // counts what the player does, so that a late recount knows it has been overtaken

  const recount = () => {
    turn++;
    count(ctx, q);
  };

  recount();

  return new Promise(done => {
    const stops = [
      ctx.listen('digit', write),
      ctx.listen('erase', erase),
      ctx.listen('move', move),
      ctx.listen('pick', pick),
    ];

    function finish(): void {
      stops.forEach(stop => stop());
      done(solved);
    }

    function write(digit: string): void {
      const at = slab.sel;
      if (busy || !at) return;

      const column = stepOf(q, at);
      const mine = ++turn;
      slab.set(at, digit);
      audio.sfx.carve();

      const next = q.order.find(id => slab.vals[id] == null);
      if (next) slab.select(next);
      else {
        busy = true;
        slab.select(null);
        clock.wait(CHECK_AFTER).then(check);
      }

      // what became of the column just written is shown for a moment before the next column is counted out
      count(ctx, q, column);
      clock.wait(REGROUPED_FOR).then(() => {
        if (mine == turn) count(ctx, q);
      });
    }

    // an empty box hands the eraser to the one before it
    function erase(): void {
      const at = slab.sel;
      if (busy || !at) return;

      if (slab.vals[at] != null) {
        slab.clear(at);
        return recount();
      }

      const i = q.order.indexOf(at);
      if (i > 0) {
        const before = q.order[i - 1];
        slab.select(before);
        slab.clear(before);
        recount();
      }
    }

    function move(dir: Direction): void {
      const to = !busy && slab.neighbor(dir);
      if (to) pick(to);
    }

    function pick(id: string): void {
      if (busy) return;
      slab.select(id);
      recount();
    }

    async function check(): Promise<void> {
      const wrong = wrongIds(q, slab.vals);
      if (!wrong.length) return finish();

      solved.misses++;
      audio.sfx.thud();
      slab.flag(wrong, 'bad');

      if (stopOnMiss) {
        solved.gaveUp = true;
        await clock.wait(FLAGGED_FOR);
        return finish();
      }

      explain(wrong[0]);
      await clock.wait(FLAGGED_FOR);
      slab.unflag(wrong, 'bad');
      wrong.forEach(id => slab.clear(id));

      if (ctx.torchesOut()) {
        solved.dark = true;
        await ctx.blackout();
      }

      slab.select(wrong[0]);
      busy = false;
      recount();
    }

    // the first miss names the mistake if it is a known one; after that the step itself is given, at the cost of a torch
    function explain(id: string): void {
      if (solved.misses > 1) {
        ctx.loseTorch();
        // every box the player fills is a cell of some step
        screen.say(cellsOf(q).find(cell => cell.id == id)!.hint, true);
        return;
      }

      const nearly = () => `Nästan. Titta på ${q.near?.(id) ?? 'den markerade rutan'} en gång till.`;
      screen.say(q.diagnose?.(slab.vals) ?? nearly(), true);
    }
  });
}
