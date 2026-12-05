import { rnd } from '../../scene/math.ts';
import { HALF, ROOF } from '../measures.ts';
import { T } from '../three.ts';
import { group, signs, solid } from './parts.ts';
import type { Builder } from './types.ts';

const CHAIN_AT = 14; // how far from the bridge's end its chains are made fast

// A drawbridge standing on end at the brink, the chasm showing past its sides. The signs are on the side that
// becomes the roadway: it falls away from the player on two chains, and lands in a cloud of dust.
export const bridge: Builder = {
  abyss: { bed: 0x0c4a54, light: 0x2fb7c4 }, // water

  raise(works, d) {
    const { world, mat, live, puff } = works;
    const { pit } = d;
    if (!pit) throw new Error('En bro utan grop.');

    const length = pit.to - pit.from;
    const grp = group(works, d.at, -HALF);
    solid(grp, new T.BoxGeometry(18, length, 260), mat.slabs, 9, length / 2, 0);
    signs(works, grp, d, 240, 300, 0, HALF, [70, 0, 310, 300]);

    const chains = [-1, 1].map(side =>
      solid(world, new T.CylinderGeometry(1.8, 1.8, 1, 6), mat.iron, 0, 0, side * 118),
    );
    const up = new T.Vector3(0, 1, 0);
    const a = new T.Vector3();
    const b = new T.Vector3();
    let down = false;

    live.push(() => {
      const turn = (d.o * Math.PI) / 2;
      grp.rotation.z = -turn;

      // each chain is stretched from the ceiling to the bridge's far end
      for (const chain of chains) {
        const z = chain.position.z;
        a.set(d.at + 90, ROOF, z);
        b.set(d.at + (length - CHAIN_AT) * Math.sin(turn), -HALF + (length - CHAIN_AT) * Math.cos(turn), z);
        chain.scale.y = a.distanceTo(b);
        chain.quaternion.setFromUnitVectors(up, b.clone().sub(a).normalize());
        chain.position.copy(a).add(b).multiplyScalar(0.5);
      }

      if (d.o >= 1 && !down) {
        for (let i = 0; i < 90; i++) {
          puff(pit.to + rnd(-30, 30), -HALF + 4, rnd(-130, 130), rnd(-60, 90), rnd(30, 170), rnd(-40, 40));
        }
      }
      down = d.o >= 1;
    });

    return { face: d.at };
  },
};
