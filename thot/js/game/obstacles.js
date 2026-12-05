// How each kind of obstacle is met, opened and crossed. A floor has one kind that is found nowhere else. `again` is said at one met before, where the usual line does not fit. The scenes draw them and `plan` in engine/scene.js places them;
// a new kind is an entry here, one in the plan and a builder in each scene.
import { linear } from '../engine/clock.js';

const fall = u => u * u, out = u => 1 - (1 - u) * (1 - u);
const rise = ms => async ({ scene, clock, audio }, d) => { audio.sfx.rumble(ms / 1000); scene.quake(1); await clock.tween(d, 'o', 1, ms); };
// One leap to x: up and down again while the ground passes under.
async function hop({ scene, clock, audio }, x) {
  const torch = scene.torch, ms = 440;
  clock.tween(torch, 'lift', 46, ms / 2, out).then(() => clock.tween(torch, 'lift', 0, ms / 2, fall));
  await scene.walkTo(x, ms, linear);
  audio.sfx.foot(4); scene.quake(.2);
  await clock.wait(150);
}

export const OBSTACLES = {
  door: { meet: 'Dörren är förseglad. Räkna själv.', opened: 'Dörren öppnas.', open: rise(2100) },
  scroll: {
    meet: 'En papyrus hänger för gången, full av tecken. Räkna, så rullas den upp.', opened: 'Papyrusen rullas upp.',
    async open({ clock, audio }, d) { audio.sfx.sand(1.5); await clock.tween(d, 'o', 1, 1500); audio.sfx.thud(); },
  },
  sun: {
    meet: 'Solporten öppnas bara av ljus. Räkna, så vrids spegeln.', opened: 'Spegeln kastar solen på porten. Den delar sig.',
    async open({ scene, clock, audio }, d) {
      scene.look(scene.aim.x, 0, 1); audio.sfx.chain(.9);
      await clock.tween(d, 'pour', 1, 1100);
      audio.sfx.chime(); await clock.wait(500);
      await rise(2200)({ scene, clock, audio }, d);
    },
  },
  grain: {
    meet: 'Korn fyller gången ända upp till taket. Räkna, så öppnas luckan i golvet.', opened: 'Luckan öppnas. Kornet rinner undan.',
    async open({ scene, clock, audio }, d) { audio.sfx.sand(2.6); scene.quake(.3); await clock.tween(d, 'o', 1, 2600, linear); audio.sfx.thud(); },
  },
  ferry: {
    meet: 'Nilen står i salen. Räkna, så kommer vassbåten längs repet.', opened: 'Repet spänns. Båten kommer.',
    async open({ scene, clock, audio }, d) { scene.look((d.pit.from + d.pit.to) / 2, 0, .8); audio.sfx.chain(1.2); await clock.tween(d, 'o', 1, 2400); await clock.wait(300); },
    async cross({ scene, clock, audio }, d) {
      const torch = scene.torch, near = d.pit.from + 92, far = d.pit.to - 92, ms = 3200;
      await scene.walkTo(near); audio.sfx.foot(2);
      torch.carried = true; audio.sfx.sand(ms / 1000);
      clock.tween(d, 'ride', 1, ms, linear); await scene.walkTo(far, ms, linear);
      torch.carried = false; audio.sfx.thud();
      await scene.walkTo(d.pit.to + 44);
    },
  },
  balance: {
    meet: 'En våg över avgrunden, och hjärtat väger tyngst. Räkna, så väger skålarna jämnt.', opened: 'Vikterna faller på plats. Vågen står still.',
    async open({ scene, clock, audio }, d) {
      scene.look((d.pit.from + d.pit.to) / 2, 30, .9);
      for (const to of [1 / 3, 2 / 3, 1]) { await clock.tween(d, 'pour', to, 260, linear); audio.sfx.thud(); }
      audio.sfx.chain(1.6); await clock.tween(d, 'o', 1, 1800);
      audio.sfx.thud(); scene.quake(.8); await clock.wait(300);
    },
  },
  bars: {
    meet: 'Ett galler spärrar gången. Räkna, så dras det upp.', opened: 'Gallret dras upp.',
    async open({ scene, clock, audio }, d) { audio.sfx.chain(1.7); scene.quake(.4); await clock.tween(d, 'o', 1, 1700, linear); audio.sfx.thud(); },
  },
  bridge: {
    meet: 'En avgrund. Bron står uppfälld framför dig. Räkna, så fälls den.', opened: 'Bron fälls över avgrunden.',
    async open({ scene, clock, audio }, d) {
      scene.look(scene.aim.x, 0, 1); audio.sfx.chain(1.9);
      await clock.wait(600);
      await clock.tween(d, 'o', 1, 1400, fall);
      audio.sfx.thud(); scene.quake(1.6);
      await clock.wait(500);
    },
  },
  lift: {
    meet: 'Ett schakt. Hissen sjunker när sanden väger rätt. Räkna, så rinner den.', opened: 'Sanden rinner. Hissen sjunker.',
    again: 'En avsats till. Räkna, så sjunker hissen vidare.',
    async open({ scene, clock, audio }, d) {
      scene.aim.follow = true;   // back from the tablet, so that the chutes are in view
      await clock.wait(500);
      audio.sfx.sand(1.6);
      await clock.tween(d, 'pour', 1, 1600, linear);
      audio.sfx.chain(2.4); scene.quake(.5);
      await clock.tween(d, 'o', 1, 2400);
      scene.aim.follow = false; audio.sfx.thud(); scene.quake(1.2);
    },
  },
  stones: {
    meet: 'Bakom stenen har golvet rasat. Räkna, så stiger stenar ur djupet.', opened: 'Stenar stiger ur djupet. Hoppa!',
    async open(ctx, d) { ctx.scene.look(ctx.scene.aim.x, 0, 1); await rise(2600)(ctx, d); },
    async cross(ctx, d) { await ctx.scene.walkTo(d.pit.from - 14); for (const x of [...d.stones, d.pit.to + 44]) await hop(ctx, x); },
  },
};
