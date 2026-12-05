// Thot shows a problem worked out, a step for each touch: on his wall, or on the player's tablet when the wall
// has no room for it.
import { chain } from '../../math/core.ts';
import type { Problem } from '../../math/types.ts';
import type { Game } from '../context.ts';
import { GLOW_STAGGER } from './tablet.ts';

const CARVE_MS = 190; // from one sign of the problem to the next
const WRITE_MS = 280; // before each digit of a step

export async function demo(ctx: Game, p: Problem, intro: string): Promise<void> {
  for (const q of chain(p)) {
    const words = q === p ? intro : `Sedan räknar jag vidare med svaret: ${q.text}.`;
    const own = q.layout.kind == 'inline' && q.layout.own;

    await (own ? onTablet : onWall)(ctx, q, words);
  }
  ctx.screen.picture(null);
}

async function onWall(ctx: Game, q: Problem, words: string): Promise<void> {
  const { scene, clock, audio, screen, wall } = ctx;
  const board = wall.board;

  wall.open(q);
  screen.picture(q.pic);
  screen.say(words);
  await clock.wait(500);

  for (const sign of board.shown()) {
    scene.beamTo(sign);
    await clock.wait(CARVE_MS);
    sign.classList.add('new');
    audio.sfx.carve();
  }
  board.rules().forEach(rule => rule.classList.add('new'));
  clock.tween(scene.fx, 'wall', 1, 800);
  await ctx.next();

  for (const step of q.steps) {
    board.focus(step.col);
    board.ring(step.col);
    screen.say(step.say);
    if (step.pic) screen.picture(step.pic);

    for (const cell of step.cells) {
      scene.beamTo(board.cell(cell.id));
      await clock.wait(WRITE_MS);
      board.set(cell.id, cell.v);
      audio.sfx.step();
    }
    await ctx.next();
  }

  board.focus(null);
  board.ring();
  screen.say(`${q.result}.`);
  await ctx.next();

  clock.tween(scene.fx, 'wall', 0.25, 700);
  await wall.close();
}

// The wall has room for a sum, not for a sentence or a drawing. Such a task Thot works on the player's own tablet,
// with no keys up.
async function onTablet(ctx: Game, q: Problem, words: string): Promise<void> {
  const { clock, audio, screen, slab } = ctx;

  slab.show(q);
  screen.tablet(true);
  ctx.fitTablet();
  screen.picture(q.pic);
  screen.say(words);
  await ctx.next();

  for (const step of q.steps) {
    slab.focus(step.col);
    screen.say(step.say);
    screen.picture(step.pic ?? q.pic);

    for (const cell of step.cells) {
      await clock.wait(WRITE_MS);
      slab.set(cell.id, cell.v);
      audio.sfx.step();
    }
    await ctx.next();
  }

  slab.focus(null);
  slab.flag(q.order, 'ok', GLOW_STAGGER);
  screen.say(`${q.result}.`);
  await ctx.next();

  screen.tablet(false);
  screen.picture(null);
  await clock.wait(600);
}
