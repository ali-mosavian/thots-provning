import type { Ctx, Obstacle, Pit } from '../../types.ts';
import { box } from '../../brush.ts';
import { FLOOR } from '../measures.ts';
import { abyss } from './stone.ts';
import type { ObstacleDef } from './types.ts';

const GOLD = '#d8a94a';
const TILT = 0.34; // how far the heart tips the beam, in radians

// a pan hung from the beam's end: the heart in the near one, the weights and the feather in the far one
function pan(c: Ctx, d: Obstacle, x: number, y: number, side: -1 | 1) {
  c.strokeStyle = 'rgba(216,169,74,.85)';
  c.lineWidth = 1.6;
  c.beginPath();
  c.moveTo(x - 24, y + 76);
  c.lineTo(x, y);
  c.lineTo(x + 24, y + 76);
  c.stroke();

  c.fillStyle = GOLD;
  c.beginPath();
  c.arc(x, y + 76, 26, 0, Math.PI);
  c.fill();

  if (side < 0) {
    c.fillStyle = '#b5452c';
    c.beginPath();
    c.arc(x, y + 64, 13, 0, 6.3);
    c.fill();
    return;
  }

  c.fillStyle = '#8d7757';
  for (let j = 0; j < 3; j++) {
    if (d.pour * 3 > j) c.fillRect(x - 19 + j * 13, y + 62, 11, 14);
  }
  c.fillStyle = '#f4f0e2';
  c.beginPath();
  c.ellipse(x + 4, y + 50, 4, 13, 0.35, 0, 6.3);
  c.fill();
}

function balanceOverPit(c: Ctx, d: Obstacle, { from, to }: Pit) {
  const cx = (from + to) / 2;
  const half = (to - from) / 2 + 6;
  const tilt = (1 - d.o) * TILT;
  const arm = half - 40;

  box(c, '#343a63', cx - 15, FLOOR + 30, 30, 360);
  c.fillStyle = GOLD;
  c.beginPath();
  c.moveTo(cx - 24, FLOOR + 36);
  c.lineTo(cx, FLOOR + 6);
  c.lineTo(cx + 24, FLOOR + 36);
  c.fill();

  for (const side of [-1, 1] as const) {
    pan(c, d, cx + side * arm * Math.cos(tilt), FLOOR + 14 - side * arm * Math.sin(tilt), side);
  }

  c.save();
  c.translate(cx, FLOOR + 8);
  c.rotate(-tilt);
  box(c, '#b39b74', -half, -8, 2 * half, 14);
  box(c, GOLD, -half, -8, 2 * half, 3);
  box(c, '#7c6a4e', -half, 6, 2 * half, 4);
  c.restore();
}

// A balance over its pit: the heart weighs the near pan down until weights fall in the far one, and then the beam
// is the way over.
export const balance: ObstacleDef = {
  pit: 380,
  flat: true,

  chasm(c, d, pit) {
    abyss(c, pit, '#141a5c');
    balanceOverPit(c, d, pit);
  },
};
