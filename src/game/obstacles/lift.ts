import { linear } from '../../engine/clock.ts';
import type { ObstacleRule } from './types.ts';

export const lift: ObstacleRule = {
  meet: 'Ett schakt. Hissen sjunker när sanden väger rätt. Räkna, så rinner den.',
  opened: 'Sanden rinner. Hissen sjunker.',
  again: 'En avsats till. Räkna, så sjunker hissen vidare.',

  async open({ scene, clock, audio }, d) {
    scene.aim.follow = true; // back from the tablet, so that the chutes are in view
    await clock.wait(500);

    audio.sfx.sand(1.6);
    await clock.tween(d, 'pour', 1, 1600, linear);

    audio.sfx.chain(2.4);
    scene.quake(0.5);
    await clock.tween(d, 'o', 1, 2400);

    scene.aim.follow = false;
    audio.sfx.thud();
    scene.quake(1.2);
  },
};
