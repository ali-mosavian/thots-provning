import type { Ctx, Pit } from '../../types.ts';
import { box, shade } from '../../brush.ts';
import { CEIL, FLOOR } from '../measures.ts';

interface Slot {
  x: number;
  w: number;
}

const SANDSTONE = ['#b7a17b', '#9f8967', '#77654a'];

/** A block's whole slot filled with stone, lit from the player's side. */
export function stoneFace(c: Ctx, d: Slot, [near, mid, far]: readonly string[] = SANDSTONE): void {
  const stone = c.createLinearGradient(d.x - d.w / 2, 0, d.x + d.w / 2, 0);
  stone.addColorStop(0, near);
  stone.addColorStop(0.45, mid);
  stone.addColorStop(1, far);
  box(c, stone, d.x - d.w / 2, CEIL, d.w, 300);
}

/** A slab of stone that lifts: what a block is unless its kind says otherwise. */
export function slab(c: Ctx, d: Slot & { o: number }): void {
  c.translate(0, -d.o * 300);
  stoneFace(c, d);

  c.strokeStyle = 'rgba(50,34,18,.5)';
  c.lineWidth = 1.6;
  c.beginPath();
  for (const y of [-120, -112, 112, 120]) {
    c.moveTo(d.x - d.w / 2, y);
    c.lineTo(d.x + d.w / 2, y);
  }
  c.stroke();
}

/** The dark of a pit, down to the colour of what lies at its bottom. */
export function abyss(c: Ctx, { from, to }: Pit, bed: string): void {
  box(c, shade(c, 0, FLOOR, 0, FLOOR + 380, ['#15101a', bed]), from, FLOOR, to - from, 380);
}
