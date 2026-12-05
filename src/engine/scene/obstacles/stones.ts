import { clamp } from '../../clock.ts';
import { smoothstep } from '../math.ts';
import { FLOOR } from '../measures.ts';
import { abyss } from './stone.ts';
import type { ObstacleDef } from './types.ts';

// Stepping stones that rise one after another out of a pit of embers. Its signs are on a thin slab at the brink.
export const stones: ObstacleDef = {
  pit: 420,
  stones: 3,

  chasm(c, d, pit) {
    abyss(c, pit, '#b5330b');

    c.fillStyle = '#9c8763';
    d.stones.forEach((x, i) => {
      const risen = smoothstep(clamp(d.o * 2 - i * 0.5));
      c.fillRect(x - 27, FLOOR + 250 * (1 - risen), 54, 380);
    });
  },
};
