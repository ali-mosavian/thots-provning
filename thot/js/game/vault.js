// Tabellvalvet: a short daily round of the multiplication table. The player recalls and types each product; nothing is
// chosen from a list. A miss is shown worked out from an easier fact, typed once from the picture, and asked again later
// in the round (game/facts.js). There is no countdown and no torch to lose: the time of each answer is taken unseen.
import { command } from './director.js';
import { fact } from '../math/table.js';

// Resolves with what was typed once it is as long as the answer, and how long that took.
function answer(ctx, f) {
  const { clock, audio, vault } = ctx, t0 = clock.t;
  let typed = '';
  vault.ask(f.a, f.b, f.key);
  return new Promise(done => {
    const stops = [
      ctx.listen('digit', d => {
        typed += d; vault.typed(typed); audio.sfx.carve();
        if (typed.length < String(f.v).length) return;
        stops.forEach(stop => stop()); done({ ok: +typed == f.v, typed, ms: (clock.t - t0) * 1000 });
      }),
      ctx.listen('erase', () => { typed = typed.slice(0, -1); vault.typed(typed); })];
  });
}

// Thot shows the fact worked out, and the player types the answer once with it in view.
async function teach(ctx, f) {
  const { screen, clock, audio, vault } = ctx;
  for (let copied = false; !copied;) {
    vault.typed(f.v, 'shown'); screen.picture(f.pic); screen.say(f.say, true);
    await ctx.next();
    screen.say('Skriv svaret själv.');
    copied = (await answer(ctx, f)).ok;
    if (!copied) { audio.sfx.thud(); vault.typed(f.v, 'bad'); await clock.wait(500); }
  }
  vault.typed(f.v, 'ok'); screen.picture(null); screen.say('');
  await clock.wait(450);
}

command('vault', async ctx => {
  const { screen, clock, audio, facts, vault, progress } = ctx;
  const was = facts.counts(), round = facts.round(), t0 = clock.t;
  vault.show(facts.stone);
  screen.say(was.unseen == was.total ? 'Tabellvalvet. Varje sten är ett tal i tabellen. Thot vill se vilka du redan kan.'
    : was.due ? `Tabellvalvet. ${was.due} ${was.due == 1 ? 'sten väntar' : 'stenar väntar'} på dig i dag.`
    : was.unseen ? 'Tabellvalvet. I dag letar vi upp nya stenar.' : 'Tabellvalvet. Alla stenar lyser. Vi håller dem varma.');
  await ctx.next();
  screen.say('Skriv svaret. Ta den tid du behöver.'); screen.keys(true); audio.music('solve');
  await clock.wait(500);
  for (let key; (key = round.next((clock.t - t0) * 1000));) {
    const f = fact(key, Math.random() < .5), before = facts.stone(key), r = await answer(ctx, f), verdict = round.answer(key, r.ok, r.ms);
    const look = facts.stone(key), won = look.startsWith('gold') && !before.startsWith('gold');
    screen.say('');
    if (r.ok) {
      vault.typed(f.v, 'ok'); vault.paint(key, look, won);
      progress.addGold(verdict == 'fast' ? 2 : 1); screen.gold(progress.gold, true);
      if (won || verdict == 'learned') audio.sfx.chime(); else audio.sfx.coin();
      if (verdict == 'learned') screen.say('Den sitter. Den kommer tillbaka i morgon.');
      await clock.wait(won || verdict == 'learned' ? 900 : 450);
    } else {
      audio.sfx.thud(); vault.typed(r.typed, 'bad'); vault.paint(key, look);
      await clock.wait(500);
      await teach(ctx, f);
    }
  }
  const now = facts.counts(), fresh = now.gold - was.gold;
  vault.rest(); screen.keys(false); audio.music('calm'); audio.sfx.chime();
  screen.say(`Rundan är klar. ${fresh > 0 ? `${fresh} ${fresh == 1 ? 'ny sten' : 'nya stenar'} av guld. ` : ''}${now.gold} av ${now.total} lyser.`);
  await ctx.next();
  vault.hide();
});
