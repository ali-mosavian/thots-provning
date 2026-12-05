// Stars and taking up a room: a chamber left after two obstacles goes on from the third without its lesson, and its
// end shows what was won.
import { find as findIn } from '../../../src/ui/dom.ts';
import type { Bot } from '../bot.ts';

const ROOM = 'headadd';

// What the end card, the map and the grown-up page say of the chamber just won.
async function told(bot: Bot, fails: string[]): Promise<void> {
  const { thot, find, seek, key } = bot;
  const room = thot.level.chambers[2];

  if (thot.progress.stars(room) != 2) {
    fails.push(`four obstacles right at the first try gave ${thot.progress.stars(room)} stars, not two`);
  }

  const won = seek('#end .won .stars');
  if (!won || won.textContent.length != 3 || findIn(won, 'i').textContent.length != 1) {
    fails.push('the end card does not show two stars of three');
  }

  key('Enter');
  await thot.step(0.4);
  if (!/★★/.test(find(`#map [data-arg=${ROOM}] .s`).textContent)) {
    fails.push('the map does not show the stars of a finished chamber');
  }

  bot.open('floors');
  await thot.step(0.3);
  bot.open('report');
  await thot.step(0.3);

  const row = [...find('#map').querySelectorAll('tr')].find(r => /Talsorter/.test(r.textContent));
  if (!row || !/4 av 4/.test(row.textContent) || !/i dag/.test(row.textContent)) {
    fails.push(`the grown-up page does not say how the played chamber went: ${row?.textContent}`);
  }
}

export async function stars(bot: Bot): Promise<string[]> {
  const { thot, find, seek, key, until } = bot;
  const fails: string[] = [];

  await bot.home();
  bot.open('floors');
  await thot.step(0.3);
  if (find('#map').querySelectorAll('ol.floors button').length != 6) {
    return ['the pyramid does not show six floors'];
  }

  bot.open('v1');
  await thot.step(0.3);
  if (thot.level.id != 'v1' || !seek(`#map [data-arg=${ROOM}]`)) {
    return ['choosing a floor in the pyramid did not open its map'];
  }

  bot.open(ROOM);
  if (!(await until(() => bot.atDoor(3)))) return ['never reached the third obstacle'];

  key('Escape');
  await thot.step(0.5);
  bot.open(ROOM);
  await thot.step(1);

  const obstacles = thot.scene.doors.length;
  if (obstacles != 2) {
    fails.push(`a chamber left after two of four obstacles came back with ${obstacles} obstacles`);
  }

  const words = () => find('#cap').textContent;
  let lesson = /redan kan|vill se|Minnesrummet/.test(words());
  const each = () => {
    lesson ||= !!thot.ctx.flags.taught || /redan kan|vill se/.test(words());
  };

  if (!(await until(bot.onCard, { each }))) {
    return [...fails, 'the chamber taken up half way could not be finished'];
  }
  if (lesson) fails.push('a chamber taken up half way played its pretest or lesson again');

  await told(bot, fails);
  return fails;
}
