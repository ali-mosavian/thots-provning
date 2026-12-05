import type { Ctx, Gate } from '../../types.ts';
import { slab } from './stone.ts';
import type { BlockDef } from './types.ts';

// the two frames cut into its face, one inside the other
const FRAMES = [
  { w: 100, h: 196 },
  { w: 84, h: 180 },
];

// The last block of every corridor: a slab that lifts, wider than a door and framed. It carries the key, not a number.
export const gate: BlockDef<Gate> = {
  face(c, d) {
    slab(c, d);
    c.strokeStyle = 'rgba(44,30,16,.7)';
    for (const { w, h } of FRAMES) c.strokeRect(d.x - w / 2, -h / 2, w, h);
  },
};

/** The frames as far round as the key's ink has run. */
export function traceInk(c: Ctx, d: Gate): void {
  for (const { w, h } of FRAMES) {
    const around = 2 * (w + h);
    c.setLineDash([around * d.ink, around]);
    c.strokeRect(d.x - w / 2, -h / 2, w, h);
  }
}
