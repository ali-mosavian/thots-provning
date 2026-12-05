import { linear } from '../../engine/clock.ts';
import { pitOf } from './moves.ts';
import type { ObstacleRule } from './types.ts';

export const balance: ObstacleRule = {
  meet: 'En våg över avgrunden, och hjärtat väger tyngst. Räkna, så väger skålarna jämnt.',
  opened: 'Vikterna faller på plats. Vågen står still.',

  async open({ scene, clock, audio }, d) {
    const pit = pitOf(d);
    scene.look((pit.from + pit.to) / 2, 30, 0.9);

    for (const to of [1 / 3, 2 / 3, 1]) {
      await clock.tween(d, 'pour', to, 260, linear);
      audio.sfx.thud();
    }

    audio.sfx.chain(1.6);
    await clock.tween(d, 'o', 1, 1800);

    audio.sfx.thud();
    scene.quake(0.8);
    await clock.wait(300);
  },
};
