import { hop, pitOf, rise } from './moves.ts';
import type { ObstacleRule } from './types.ts';

export const stones: ObstacleRule = {
  meet: 'Bakom stenen har golvet rasat. Räkna, så stiger stenar ur djupet.',
  opened: 'Stenar stiger ur djupet. Hoppa!',

  async open(stage, d) {
    stage.scene.look(stage.scene.aim.x, 0, 1);
    await rise(2600)(stage, d);
  },

  async cross(stage, d) {
    const pit = pitOf(d);
    await stage.scene.walkTo(pit.from - 14);

    for (const x of [...d.stones, pit.to + 44]) await hop(stage, x);
  },
};
