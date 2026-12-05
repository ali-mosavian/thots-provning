// The player's tablet as a task uses it: raised with a problem, lowered again, and the column being worked
// counted out in signs beside it.
import type { Cell, Problem, Step } from '../../math/types.ts';
import type { Game } from '../context.ts';

const LOWER_MS = 600;

// all its boxes glow, one after the other this many ms apart
export const GLOW_STAGGER = 90;

export function raise(ctx: Game, q: Problem): void {
  ctx.slab.show(q);
  ctx.screen.input(true);
  ctx.audio.music('solve');
  ctx.fitTablet();
}

export async function lower(ctx: Game): Promise<void> {
  ctx.screen.input(false);
  ctx.screen.picture(null);
  ctx.audio.music('calm');
  await ctx.clock.wait(LOWER_MS);
}

export const stepOf = (q: Problem, id: string | null): Step | undefined =>
  q.steps.find(step => step.cells.some(cell => cell.id == id));

export const cellsOf = (q: Problem): Cell[] => q.steps.flatMap(step => step.cells);

// In a chamber of numerals the column being worked is counted out in signs beside the tablet: as it stands before its
// digit is written, and regrouped after. `step` is the column to show; without one, the column of the selected cell.
// Says whether anything was counted.
export function count(ctx: Game, q: Problem, step: Step | undefined = stepOf(q, ctx.slab.sel)): boolean {
  if (!ctx.chamber?.numerals || !step?.count) return false;

  const done = ctx.slab.vals['r' + step.col] != null;
  ctx.screen.picture({ kind: 'count', ...step.count, done });
  return true;
}
