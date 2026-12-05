import { clamp } from '../../clock.ts';
import { rnd, smoothstep } from '../../scene/math.ts';
import { DEEP, HALF } from '../measures.ts';
import { T } from '../three.ts';
import { group, signs, slides, solid } from './parts.ts';
import type { Builder } from './types.ts';

const SINK = -300;
const SUNK = 250; // how far under the floor a stone waits

// A pit of embers. The signs are on a standing stone at the brink, which sinks into the pit as the stones
// to cross on rise.
export const stones: Builder = {
  abyss: { bed: 0xb5330b, light: 0xff6a22 }, // embers

  raise(works, d) {
    const { mat, box, live, puff } = works;
    const grp = group(works, d.at + 13, -18);

    solid(grp, new T.BoxGeometry(26, 264, 236), mat.slabs, 0, 0, 0);
    signs(works, grp, d, 236, 264, -13, 0, [72, 18, 308, 282]);
    slides(works, grp, d, SINK);

    // the stones come up one after another
    const tops = d.stones.map(x => box(60, DEEP, 180, mat.slabs, x, 0, 0, true));
    live.push(() =>
      tops.forEach((m, i) => {
        const p = clamp(d.o * 2 - i * 0.5);
        m.position.y = -HALF - DEEP / 2 - SUNK * (1 - smoothstep(p));
        if (p > 0.02 && p < 0.98) {
          puff(
            m.position.x + rnd(-30, 30),
            m.position.y + DEEP / 2,
            rnd(-90, 90),
            rnd(-20, 20),
            rnd(20, 70),
            rnd(-20, 20),
          );
        }
      }),
    );

    return { face: d.at, slide: SINK };
  },
};
