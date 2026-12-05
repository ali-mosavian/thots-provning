// Tabellvalvet: a round of the table. The player types products; a miss is shown worked out, typed once, and asked
// again after two others.
import type { Bot } from '../bot.ts';
import { TOP_BAR } from '../checks/measures.ts';

const FACTS = 55;
const ANSWER_SECONDS = 1.3;

function numbers(text: string): string[] {
  const found = text.match(/\d+/g);
  if (!found) throw new Error(`no numbers in "${text}"`);
  return found;
}

// 6 · 7 is the fact 7 · 6
const same = (a: string, b: string): boolean => String(numbers(a).sort()) == String(numbers(b).sort());

// a wrong answer with as many digits as the right one
function miss(product: number): string {
  const digits = String(product).length;
  return String(product + 1)
    .slice(-digits)
    .padStart(digits, '1');
}

export async function vault(bot: Bot): Promise<string[]> {
  const { thot, find, seek, key } = bot;
  const fails: string[] = [];

  const question = () => find('#vault .f').textContent;
  const product = () => numbers(question()).reduce((a, b) => a * Number(b), 1);

  async function type(answer: string | number): Promise<void> {
    for (const digit of String(answer)) key(digit);
    await thot.step(ANSWER_SECONDS);
  }

  await bot.home();
  bot.open('vault');
  if (!(await bot.until(question, { max: 40 }))) return ['the vault never asked a question'];

  if (find('#vault .q').getBoundingClientRect().top < TOP_BAR) {
    fails.push('the question sits under the top bar');
  }
  if (find('#cap').offsetTop + find('#cap').offsetHeight > find('#keys').offsetTop) {
    fails.push('the words run into the keys');
  }

  for (let i = 0; i < 3; i++) await type(product());
  if (thot.facts.counts().unseen != FACTS - 3) fails.push('three right answers did not turn three stones');

  const missed = question();
  const right = product();
  await type(miss(right));

  if (!seek('#pic svg') || Number(find('#vault .v').textContent) != right) {
    fails.push('a missed fact was not shown worked out with its answer');
  }
  if (!seek('#vault s.learning')) {
    fails.push('the stone of a missed fact does not show that it is being learned');
  }

  key(' ');
  await thot.step(0.5);
  await type(right);

  const next: string[] = [];
  for (let i = 0; i < 3; i++) {
    next.push(question());
    await type(product());
  }
  if (next.slice(0, 2).some(asked => same(asked, missed)) || !same(next[2], missed)) {
    fails.push(`the missed fact ${missed} did not come back after two others: ${next.join(', ')}`);
  }

  key('Escape');
  await thot.step(0.5);
  if (!thot.map.open || !find('#vault').hidden) {
    return [...fails, 'Escape did not leave the vault for the map'];
  }

  if (!/väntar/.test(bot.entry('vault').textContent)) {
    fails.push('the map does not say that a stone waits in the vault');
  }
  return fails;
}
