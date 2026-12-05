// Every chamber, played to its end on a phone. A sheet that sticks out of the screen or sinks behind the keys is the
// same fault that once cut the first digit off 6 575 / 5.
import type { Chamber, Level } from '../../../src/game/types.ts';
import type { Bot } from '../bot.ts';
import { AFTER_EVERY_MOVE } from '../checks/index.ts';
import { TOP_BAR } from '../checks/measures.ts';
import type { Play } from '../job.ts';

const MOVES = 4000;

// How a chamber stands once its end card is up.
function ending({ thot }: Bot, chamber: Chamber, fails: string[]): void {
  const { scene } = thot;
  const { id } = chamber;

  // a chamber once ended on a card in front of the open gate, with the stairs in view and never climbed
  if (scene.torch.x <= scene.flight.foot) fails.push(`${id} ended at the gate, without a step up the stairs`);

  // a dark chamber is lit by the player: every wall torch must burn at its end, and every obstacle must have said its
  // task's numbers
  if (chamber.dark && [...scene.doors, scene.gate].some(d => d.fire < 1)) {
    fails.push(`${id} ended with wall torches still dead`);
  }
  if (chamber.dark && scene.doors.some(d => !d.numbers || !d.numbers.length)) {
    fails.push(`${id} has an obstacle that never said its numbers`);
  }
}

async function climbTo(bot: Bot, level: Level): Promise<boolean> {
  const { thot } = bot;
  if (thot.level == level) return true;

  bot.open('floors');
  await thot.step(0.3);
  bot.open(level.id);
  await thot.step(0.3);
  return thot.level == level;
}

// Plays the rooms of a floor in order, and stops at the first that cannot be opened or ended.
async function playFloor(bot: Bot, level: Level, fails: string[]): Promise<void> {
  const { thot } = bot;

  for (const chamber of [...level.chambers, level.trial]) {
    const { id } = chamber;

    if (!(await climbTo(bot, level))) {
      fails.push(`the pyramid did not open ${level.id}`);
      return;
    }
    if (bot.entry(id).disabled) {
      fails.push(`${id} is locked`);
      continue;
    }
    bot.open(id);

    // every other chamber fails its pretest, so both the lesson and the skip are walked
    const even = level.chambers.indexOf(chamber) % 2 == 0;
    let taught = false;
    const wrong = () => {
      taught ||= !!thot.ctx.flags.taught;
      return even && !taught;
    };
    const each = () => AFTER_EVERY_MOVE.forEach(check => check(bot, id, fails));

    if (!(await bot.until(bot.onCard, { max: MOVES, wrong, each }))) {
      fails.push(`${id} could not be played to its end`);
      return;
    }
    ending(bot, chamber, fails);

    bot.key('Enter');
    await thot.step(0.4);
    if (!thot.progress.isDone(id)) fails.push(`${id} was not marked done`);
  }
}

export const tour =
  (floors: readonly string[]): Play =>
  async bot => {
    const { thot, find } = bot;
    const fails: string[] = [];

    await bot.home();

    // on a phone the map is taller than the screen; centred, its top slid up under the top bar where no scrolling
    // reaches it
    const top = find('#map > :first-child').offsetTop;
    if (top < TOP_BAR) fails.push(`the top of the map sits under the top bar (at ${top}px)`);

    // leaving a chamber half way must bring the map back
    bot.open('sub');
    await bot.until(bot.solving);
    bot.key('Escape');
    await thot.step(0.5);
    if (!thot.map.open) return ['Escape did not return to the map'];

    for (const level of thot.LEVELS.filter(l => floors.includes(l.id))) await playFloor(bot, level, fails);
    return fails;
  };
