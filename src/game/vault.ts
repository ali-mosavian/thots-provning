// Tabellvalvet: a short daily round of the multiplication table. The player recalls and types each product; nothing is
// chosen from a list. A miss is shown worked out from an easier fact, typed once from the picture, and asked again later
// in the round (game/facts.ts). There is no countdown and no torch to lose: the time of each answer is taken unseen.
import { fact } from '../math/table.ts';
import type { Fact } from '../math/types.ts';
import type { Game } from './context.ts';
import { command } from './director.ts';
import type { FactCounts, Round } from './types.ts';

const SHORT_PAUSE = 450;
const LONG_PAUSE = 900; // after a stone turns to gold, or a missed fact is learned
const MISS_PAUSE = 500;

interface Answer {
  ok: boolean;
  typed: string;
  ms: number;
}

// Resolves with what was typed once it is as long as the answer, and how long that took.
function answer(ctx: Game, f: Fact): Promise<Answer> {
  const { clock, audio, vault } = ctx;
  const t0 = clock.t;
  let typed = '';

  vault.ask(f.a, f.b, f.key);

  return new Promise(done => {
    const stops = [
      ctx.listen('digit', digit => {
        typed += digit;
        vault.typed(typed);
        audio.sfx.carve();
        if (typed.length < String(f.v).length) return;

        stops.forEach(stop => stop());
        done({ ok: +typed == f.v, typed, ms: (clock.t - t0) * 1000 });
      }),

      ctx.listen('erase', () => {
        typed = typed.slice(0, -1);
        vault.typed(typed);
      }),
    ];
  });
}

// Thot shows the fact worked out, and the player types the answer once with it in view.
async function teach(ctx: Game, f: Fact): Promise<void> {
  const { screen, clock, audio, vault } = ctx;

  for (let copied = false; !copied;) {
    vault.typed(f.v, 'shown');
    screen.picture(f.pic);
    screen.say(f.say, true);
    await ctx.next();

    screen.say('Skriv svaret själv.');
    copied = (await answer(ctx, f)).ok;
    if (!copied) {
      audio.sfx.thud();
      vault.typed(f.v, 'bad');
      await clock.wait(MISS_PAUSE);
    }
  }

  vault.typed(f.v, 'ok');
  screen.picture(null);
  screen.say('');
  await clock.wait(SHORT_PAUSE);
}

function welcome(was: FactCounts): string {
  if (was.unseen == was.total) {
    return 'Tabellvalvet. Varje sten är ett tal i tabellen. Thot vill se vilka du redan kan.';
  }
  if (was.due)
    return `Tabellvalvet. ${was.due} ${was.due == 1 ? 'sten väntar' : 'stenar väntar'} på dig i dag.`;
  if (was.unseen) return 'Tabellvalvet. I dag letar vi upp nya stenar.';
  return 'Tabellvalvet. Alla stenar lyser. Vi håller dem varma.';
}

function farewell(was: FactCounts, now: FactCounts): string {
  const fresh = now.gold - was.gold;
  const won = fresh > 0 ? `${fresh} ${fresh == 1 ? 'ny sten' : 'nya stenar'} av guld. ` : '';

  return `Rundan är klar. ${won}${now.gold} av ${now.total} lyser.`;
}

// One fact of the round: asked, judged, its stone painted, and taught if it was missed.
async function ask(ctx: Game, round: Round, key: string): Promise<void> {
  const { screen, clock, audio, facts, vault, progress } = ctx;

  const f = fact(key, Math.random() < 0.5);
  const before = facts.stone(key);
  const given = await answer(ctx, f);
  const verdict = round.answer(key, given.ok, given.ms);
  const look = facts.stone(key);
  const won = look.startsWith('gold') && !before.startsWith('gold');

  screen.say('');
  if (!given.ok) {
    audio.sfx.thud();
    vault.typed(given.typed, 'bad');
    vault.paint(key, look);
    await clock.wait(MISS_PAUSE);
    await teach(ctx, f);
    return;
  }

  const proud = won || verdict == 'learned';
  vault.typed(f.v, 'ok');
  vault.paint(key, look, won);
  progress.addGold(verdict == 'fast' ? 2 : 1);
  screen.gold(progress.gold, true);

  if (proud) audio.sfx.chime();
  else audio.sfx.coin();
  if (verdict == 'learned') screen.say('Den sitter. Den kommer tillbaka i morgon.');
  await clock.wait(proud ? LONG_PAUSE : SHORT_PAUSE);
}

command('vault', async (ctx: Game) => {
  const { screen, clock, audio, facts, vault } = ctx;
  const was = facts.counts();
  const round = facts.round();
  const t0 = clock.t;
  const elapsed = () => (clock.t - t0) * 1000;

  vault.show(facts.stone);
  screen.say(welcome(was));
  await ctx.next();

  screen.say('Skriv svaret. Ta den tid du behöver.');
  screen.keys(true);
  audio.music('solve');
  await clock.wait(500);

  for (let key = round.next(elapsed()); key; key = round.next(elapsed())) await ask(ctx, round, key);

  const now = facts.counts();
  vault.rest();
  screen.keys(false);
  audio.music('calm');
  audio.sfx.chime();
  screen.say(farewell(was, now));
  await ctx.next();
  vault.hide();
});
