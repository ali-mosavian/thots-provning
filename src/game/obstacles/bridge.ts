import { fall } from './moves.ts';
import type { ObstacleRule } from './types.ts';

export const bridge: ObstacleRule = {
  meet: 'En avgrund. Bron står uppfälld framför dig. Räkna, så fälls den.',
  opened: 'Bron fälls över avgrunden.',

  async open({ scene, clock, audio }, d) {
    scene.look(scene.aim.x, 0, 1);
    audio.sfx.chain(1.9);
    await clock.wait(600);
    await clock.tween(d, 'o', 1, 1400, fall);

    audio.sfx.thud();
    scene.quake(1.6);
    await clock.wait(500);
  },
};
