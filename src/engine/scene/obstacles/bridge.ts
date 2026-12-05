import { box } from '../../brush.ts';
import { FLOOR } from '../measures.ts';
import { abyss } from './stone.ts';
import type { ObstacleDef } from './types.ts';

// A drawbridge standing at the brink over water: it falls away from the player.
export const bridge: ObstacleDef = {
  pit: 340,
  flat: true,

  chasm(c, d, pit) {
    const { from, to } = pit;
    abyss(c, pit, '#0c4a54');

    c.save();
    c.translate(from, FLOOR);
    c.rotate((d.o * Math.PI) / 2);
    box(c, '#b39b74', 0, from - to, 18, to - from);
    c.restore();
  },
};
