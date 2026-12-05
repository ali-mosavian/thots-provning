import { linear } from '../../engine/clock.ts';
import type { ObstacleRule } from './types.ts';

export const bars: ObstacleRule = {
  meet: 'Ett galler spärrar gången. Räkna, så dras det upp.',
  opened: 'Gallret dras upp.',

  async open({ scene, clock, audio }, d) {
    audio.sfx.chain(1.7);
    scene.quake(0.4);
    await clock.tween(d, 'o', 1, 1700, linear);
    audio.sfx.thud();
  },
};
