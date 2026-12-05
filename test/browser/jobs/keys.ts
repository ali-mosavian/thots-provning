// The game could not be played without a mouse: the carry box, the other answer boxes, the sound switch and the end
// card had no keys.
import type { Bot } from '../bot.ts';

// The arrows between the boxes of the first sum, and the carry box above them.
async function arrows(bot: Bot, fails: string[]): Promise<void> {
  const { thot, key } = bot;
  const sel = () => thot.slab.sel;

  const ones = sel();
  key(bot.want());
  await thot.step(0.2);

  const tens = sel();
  if (!tens) throw new Error('no box is selected after the ones digit');
  const carry = 'c' + tens.slice(1);

  key('ArrowUp');
  if (sel() != carry) fails.push(`ArrowUp did not reach the carry box, selection is ${sel()}`);

  key('1');
  await thot.step(0.2);
  if (thot.slab.vals[carry] != '1') fails.push('the carry digit was not written');
  if (sel() != tens) fails.push(`after the carry digit the selection is ${sel()}, not the tens box`);

  key('ArrowRight');
  if (sel() != ones) fails.push('ArrowRight did not move to the ones box');

  key('ArrowLeft');
  if (sel() != tens) fails.push('ArrowLeft did not move back to the tens box');
}

function soundSwitch({ thot, key }: Bot, fails: string[]): void {
  const was = thot.audio.on;

  key('m');
  const flipped = thot.audio.on != was;
  key('m');

  if (!flipped || thot.audio.on != was) fails.push('M did not switch the sound and back');
}

export async function keys(bot: Bot): Promise<string[]> {
  const { thot, key, until } = bot;
  const fails: string[] = [];

  // The music played at one level throughout, so it competed with the sums. This reads the level the game asks for,
  // not the sound itself.
  let solveMax = 0;
  let travelMin = 9;
  let sawWall = false;

  const each = () => {
    const level = thot.MUSIC[thot.audio.mode];
    if (bot.solving()) solveMax = Math.max(solveMax, level);
    if (thot.scene.aim.follow) travelMin = Math.min(travelMin, level);
    sawWall ||= bot.wallUp();
  };

  await bot.home();
  bot.pick('add');
  if (!(await until(() => bot.atDoor(1), { each }))) return ['never reached the first door with keys only'];

  // a clean pretest means the method is known, so the lesson must be skipped
  if (sawWall) fails.push('Thot showed the lesson although both pretest sums were right');

  await thot.step(1);
  await arrows(bot, fails);
  soundSwitch(bot, fails);

  if (!(await until(bot.onCard, { each }))) fails.push('never reached the end of the chamber with keys only');
  if (!(solveMax < travelMin * 0.3)) {
    fails.push(`music while solving (${solveMax}) is not well below music in transitions (${travelMin})`);
  }

  key('Enter');
  await thot.step(0.3);
  if (!thot.map.open || !thot.progress.isDone('add')) {
    fails.push('Enter on the end card did not return to the map with the chamber marked done');
  }

  return fails;
}
