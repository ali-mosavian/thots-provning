// What stands in the passage and what it must be crossed on: the blocks in their slots, the pits, and what the wall
// beside an obstacle carries.
import type { Ctx } from '../types.ts';
import { sealMark } from './carvings.ts';
import { overPit, upright, type Corridor } from './corridor.ts';
import { CEIL } from './measures.ts';
import { drawFace, OBSTACLES, sealOf } from './obstacles/index.ts';

export function drawFixtures(c: Ctx, { doors }: Corridor): void {
  for (const d of doors) OBSTACLES[d.kind].fixture?.(c, d);
}

/** Each block in its slot between its jambs, with its mark. */
export function drawBlocks(c: Ctx, corridor: Corridor): void {
  for (const d of upright(corridor)) {
    const left = d.x - d.w / 2;
    const right = d.x + d.w / 2;

    if (!overPit(d)) {
      c.fillStyle = '#8d7757';
      c.fillRect(left - 24, CEIL, 15, 300);
      c.fillRect(right + 9, CEIL, 15, 300);
      c.fillStyle = 'rgba(24,14,6,.4)';
      c.fillRect(left - 9, CEIL, 9, 300);
      c.fillRect(right, CEIL, 9, 300);
    }

    c.save();
    c.beginPath();
    c.rect(left - 2, CEIL, d.w + 4, 300);
    c.clip();

    c.save();
    drawFace(c, d);
    c.restore();

    const r = d.w * 0.32;
    const y = sealOf(d);
    c.fillStyle = '#857050';
    c.beginPath();
    c.arc(d.x, y, r + 5, 0, 6.3);
    c.fill();
    c.strokeStyle = 'rgba(44,30,16,.7)';
    c.lineWidth = 2.2;
    sealMark(c, d, d.x, y, r);
    c.restore();
  }
}

// the pits and what crosses them: water under a bridge that falls away from the player, embers under stones that rise
export function drawPits(c: Ctx, { doors }: Corridor, t: number): void {
  for (const d of doors) {
    if (d.pit) OBSTACLES[d.kind].chasm?.(c, d, d.pit, t);
  }
}
