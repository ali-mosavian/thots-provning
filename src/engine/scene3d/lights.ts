// The light that hangs in the hall: wall torches from one obstacle to the next, and the glow of the signs.
import type * as THREE from 'three';
import type { Block, Gate } from '../types.ts';
import { clamp } from '../clock.ts';
import { pitOf, shineOf } from './blocks.ts';
import { GOLD, TURQUOISE } from './colours.ts';
import { DEPTH } from './measures.ts';
import type { Placed } from './obstacles/types.ts';
import { flame, type Site } from './site.ts';
import { T } from './three.ts';

/** Two wall torches facing each other, burning as far as the `fire` of the block they light the way to. */
interface Pair {
  x: number;
  of: Block;
  fires: THREE.Sprite[];
}

const SIDES = [-DEPTH + 12, DEPTH - 12];

function sconces(site: Site, x: number, of: Block): Pair {
  const { world, mat, box, put } = site;
  const fires = SIDES.map(z => {
    const fire = flame(46);
    box(12, 8, 12, mat.iron, x, 46, z, true);
    put(new T.CylinderGeometry(10, 4, 14, 10), mat.iron, x, 56, z, true);
    fire.position.set(x, 78, z);
    world.add(fire);
    return fire;
  });
  return { x, of, fires };
}

// Torches in pairs: at the start, and at every obstacle, so the way goes from one pool of light to the next.
// A pair burns as far as its obstacle's `fire`; the pair at the start follows the first obstacle.
// A few lamps are moved to the pairs nearest the player; a lamp far enough to be moved has already faded out.
export function hangSconces(site: Site, blocks: readonly Block[]): void {
  const { play, lamp, hot, wide } = site;
  const pairs = [sconces(site, 170, blocks[0])];
  for (const d of blocks) pairs.push(sconces(site, d.x - (pitOf(d) ? 170 : 40), d));

  const lamps = Array.from({ length: wide ? 4 : 2 }, () => lamp(0xff9a48, 620, 0, 90, 0));
  const far = (lamps.length / 2) * 900 - 80;

  site.live.push(t => {
    const { torch, eyes } = play;
    const near = eyes.cam.x + 300;
    const order = pairs
      .filter(p => p.of.fire > 0.01)
      .sort((a, b) => Math.abs(a.x - near) - Math.abs(b.x - near));

    lamps.forEach((l, i) => {
      const p = order[i];
      if (!p) {
        l.intensity = 0;
        return;
      }
      const fade = clamp((far - Math.abs(p.x - near)) / 350);
      const flicker = 1 + 0.08 * Math.sin(t * 9 + p.x) + 0.05 * Math.sin(t * 23 + p.x);
      l.intensity = 1.25 * torch.lit * p.of.fire * fade * flicker;
      l.position.x = p.x - 130;
    });

    for (const p of pairs) {
      p.fires.forEach((fire, i) => {
        const lit = torch.lit * p.of.fire;
        const flicker = 1 + 0.1 * Math.sin(t * 12 + p.x + i) + 0.07 * Math.sin(t * 31 + p.x * 2 + i);
        const s = flicker * Math.sqrt(lit);
        fire.visible = lit > 0.01;
        fire.scale.set(27 * s, 46 * s, 1);
        fire.material.color.setScalar(hot(5) * lit);
      });
    }
  });
}

/** One lamp for the signs that shine brightest, wherever they are now, and the light from beyond the gate. */
export function lightSigns(site: Site, blocks: readonly Placed[], gate: Gate): void {
  const { play, lamp } = site;
  const signs = lamp(TURQUOISE, 520, 0, 0, 0);
  const beyond = lamp(0xffd9a0, 1000, gate.x + 330, 60, 0);

  site.live.push(() => {
    const b = blocks.reduce((best, d) => (shineOf(d) > shineOf(best) ? d : best));
    signs.position.set(b.face - 67, 4 + b.o * (b.slide ?? 0), 0);
    signs.color.set(b.gold > b.seal ? GOLD : TURQUOISE);
    signs.intensity = 1.6 * shineOf(b);
    beyond.intensity = 1.5 * play.fx.beyond;
  });
}
