import { rise } from './moves.ts';
import type { ObstacleRule } from './types.ts';

export const sun: ObstacleRule = {
  meet: 'Solporten öppnas bara av ljus. Räkna, så vrids spegeln.',
  opened: 'Spegeln kastar solen på porten. Den delar sig.',

  async open(stage, d) {
    const { scene, clock, audio } = stage;

    scene.look(scene.aim.x, 0, 1);
    audio.sfx.chain(0.9);
    await clock.tween(d, 'pour', 1, 1100);

    audio.sfx.chime();
    await clock.wait(500);
    await rise(2200)(stage, d);
  },
};
