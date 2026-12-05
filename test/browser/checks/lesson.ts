import type { Bot } from '../bot.ts';
import { onceFor, type Check } from './types.ts';

const LEGIBLE = 11; // px

// where Thot is showing something now: his wall, or the player's own tablet with no box to fill
function lessonSheet(bot: Bot): HTMLElement | null {
  const { screen, slab, ctx } = bot.thot;

  if (bot.wallUp()) return screen.wall;
  return ctx.flags.taught && screen.solving && !slab.sel ? slab.el : null;
}

// Thot's lesson for a task with a sentence once stood on his wall, where a phone drew it 8 px high: whatever he shows
// must be readable
export const legible: Check = (bot, id, fails) => {
  const sheet = lessonSheet(bot);
  if (!sheet) return;

  const smallest = [...sheet.querySelectorAll('.tx,.c,.story')]
    .filter(e => e.textContent.trim() && !e.classList.contains('sm'))
    .map(e => parseFloat(bot.win.getComputedStyle(e).fontSize))
    .sort((a, b) => a - b)
    .at(0);

  if (smallest !== undefined && smallest < LEGIBLE) {
    const opening = `${id}: Thot shows`;
    onceFor(fails, opening, `${opening} his lesson in letters ${smallest.toFixed(1)} px high`);
  }
};
