// "It should start where you left off, and for new users it should go to main menu": every visit began on the map of
// floor 2, whoever came and wherever they had been. Three visits with what the browser keeps between them: a new
// player meets the pyramid, one who closed the game inside a room is back in it, and one who left for the map meets
// that floor's map.
import { createBot, type Bot } from '../bot.ts';
import { openGame } from '../frame.ts';
import type { Play } from '../job.ts';
import { reason } from '../reason.ts';

const SAVED = ['thot.v1', 'thot.facts.v1'];

// the room being played, read anew each time: the game changes it between two looks
const room = ({ thot }: Bot) => thot.ctx.chamber;

async function landed(bot: Bot): Promise<void> {
  await bot.until(() => bot.thot.map.open || room(bot));
  await bot.thot.step(0.3);
}

const newPlayer: Play = async bot => {
  const { thot, seek } = bot;
  const fails: string[] = [];

  await landed(bot);
  if (!seek('#map ol.floors') || room(bot)) return ['a new player did not start at the pyramid'];

  bot.open('v3');
  await thot.step(0.3);
  bot.open('clock');
  await thot.step(1);
  if (room(bot)?.id != 'clock') fails.push('the first chamber of floor 3 did not open');

  return fails;
};

const closedInsideRoom: Play = async bot => {
  const { thot } = bot;
  const fails: string[] = [];

  await landed(bot);
  if (room(bot)?.id != 'clock' || thot.map.open) {
    const where = thot.map.open ? 'on a map' : `in ${room(bot)?.id}`;
    return [`a player who closed the game inside a chamber started ${where}`];
  }
  if (thot.level.id != 'v3') fails.push(`back in the chamber, the floor is ${thot.level.id}`);

  bot.key('Escape');
  await thot.step(0.5);
  if (!thot.map.open) fails.push('Escape did not leave the chamber for the map');

  return fails;
};

const leftForMap: Play = async bot => {
  const { seek } = bot;

  await landed(bot);
  const inside = room(bot);
  if (inside) return [`a player who had left for the map started inside ${inside.id}`];

  if (seek('#map ol.floors') || !seek('#map [data-arg=clock]')) {
    return ['a player who left from the map of floor 3 did not start there'];
  }
  return [];
};

export const start = {
  name: 'start',
  width: 375,
  height: 667,

  // The visits share this page's storage, which is put back as it was.
  async play(): Promise<string[]> {
    const kept = SAVED.map(key => localStorage.getItem(key));
    const fails: string[] = [];

    SAVED.forEach(key => localStorage.removeItem(key));

    for (const visit of [newPlayer, closedInsideRoom, leftForMap]) {
      const frame = await openGame(start.width, start.height, '?mute');
      try {
        fails.push(...(await visit(createBot(frame.win))));
      } catch (e) {
        fails.push(`crashed: ${reason(e)}`);
      }
      frame.el.remove();
    }

    SAVED.forEach((key, i) => {
      const value = kept[i];
      if (value == null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    });
    return fails;
  },
};
