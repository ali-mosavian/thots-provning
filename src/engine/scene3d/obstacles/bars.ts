import { T } from '../three.ts';
import { group, partition, signs, slides, solid } from './parts.ts';
import type { Builder } from './types.ts';

const LIFT = 294;

// a grating one can see through, with the signs on a plate hung on it
export const bars: Builder = {
  raise(works, d) {
    const { iron, slabs } = works.mat;
    const grp = group(works, d.x, -5);

    for (let z = -100; z <= 100; z += 25) solid(grp, new T.CylinderGeometry(5, 5, 290, 8), iron, 0, 0, z);
    for (const y of [-100, 116]) {
      solid(grp, new T.CylinderGeometry(4, 4, 216, 8), iron, 0, y, 0).rotation.x = Math.PI / 2;
    }
    solid(grp, new T.BoxGeometry(14, 208, 196), slabs, -13, -9, 0);
    signs(works, grp, d, 196, 208, -20, -9, [92, 66, 288, 274]);

    partition(works, d.x, 50, 220, 290);
    slides(works, grp, d, LIFT);

    return { face: d.x - 20, slide: LIFT };
  },
};
