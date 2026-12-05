// "All the levels are the same": the six floors were one corridor under a wash of colour laid over the picture.
// Each floor chosen in the pyramid must be painted as a hall of its own, and its own obstacle must stand in its first
// chamber.
import type { ObstacleKind } from '../../../src/engine/types.ts';
import type { Bot } from '../bot.ts';
import { painted } from '../checks/painted.ts';

type Colour = number[];

const OWN: Record<string, ObstacleKind> = {
  v1: 'scroll',
  v2: 'lift',
  v3: 'sun',
  v4: 'grain',
  v5: 'ferry',
  v6: 'balance',
};

const SAMPLE_EVERY = 4; // pixels
const ALIKE = 6;

// the mean colour of the picture
function mean(bot: Bot): Colour {
  const { canvas, pixels } = painted(bot);
  const data = pixels(0, 0, canvas.width, canvas.height);
  const stride = 4 * SAMPLE_EVERY;
  const sum = [0, 0, 0];

  for (let i = 0; i < data.length; i += stride) {
    for (let k = 0; k < 3; k++) sum[k] += data[i + k];
  }
  return sum.map(v => (v * stride) / data.length);
}

export async function halls(bot: Bot): Promise<string[]> {
  const { thot, seek } = bot;
  const fails: string[] = [];
  const seen: [floor: string, colour: Colour][] = [];

  await bot.home();

  for (const level of thot.LEVELS) {
    const own = OWN[level.id];

    bot.open('floors');
    await thot.step(0.3);
    bot.open(level.id);
    await thot.step(1.5);

    seen.push([level.id, mean(bot)]);
    if (!seek('#map .lure')?.textContent) {
      fails.push(`${level.id}: the map says nothing of what is special here`);
    }

    bot.open(level.chambers[0].id);
    await thot.step(0.5);
    if (!thot.scene.doors.some(d => d.kind == own)) fails.push(`${level.id}: no ${own} in its first chamber`);
    if (level.id != 'v2' && !thot.scene.bays.length) {
      fails.push(`${level.id}: nothing stands along the wall of its first chamber`);
    }

    bot.key('Escape');
    await thot.step(0.5);
  }

  for (const [i, [a, p]] of seen.entries()) {
    for (const [b, q] of seen.slice(i + 1)) {
      const far = Math.hypot(...p.map((v, k) => v - q[k]));
      if (!(far >= ALIKE)) {
        fails.push(`${a} and ${b} are painted alike (mean colour ${far.toFixed(1)} apart)`);
      }
    }
  }
  return fails;
}
