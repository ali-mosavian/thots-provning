import { linear } from '../../engine/clock.ts';
import type { ObstacleRule } from './types.ts';

export const grain: ObstacleRule = {
  meet: 'Korn fyller gången ända upp till taket. Räkna, så öppnas luckan i golvet.',
  opened: 'Luckan öppnas. Kornet rinner undan.',

  async open({ scene, clock, audio }, d) {
    audio.sfx.sand(2.6);
    scene.quake(0.3);
    await clock.tween(d, 'o', 1, 2600, linear);
    audio.sfx.thud();
  },
};
