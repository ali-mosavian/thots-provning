import type { Ctx, Obstacle, Pit } from '../../types.ts';
import { box, shade } from '../../brush.ts';
import { FLOOR } from '../measures.ts';
import { abyss } from './stone.ts';
import type { ObstacleDef } from './types.ts';

const BERTH = 92; // from either brink to where the boat lies
const WATER = FLOOR + 30;
const ROPE = FLOOR - 98;

// the rope the boat is drawn along, between two posts, with its knots; it tightens as the boat comes
function rope(c: Ctx, { from, to }: Pit, sag: number) {
  c.fillStyle = '#5a3d22';
  c.fillRect(from - 30, FLOOR - 104, 8, 104);
  c.fillRect(to + 22, FLOOR - 104, 8, 104);

  c.strokeStyle = '#e6d7a8';
  c.lineWidth = 2.6;
  c.beginPath();
  c.moveTo(from - 26, ROPE);
  c.quadraticCurveTo((from + to) / 2, ROPE + 2 * sag, to + 26, ROPE);
  c.stroke();

  c.fillStyle = '#e6d7a8';
  for (let j = 1; j < 12; j++) {
    const u = j / 12;
    const v = 1 - u;
    c.beginPath();
    c.arc(from - 26 + (to - from + 52) * u, ROPE + 4 * sag * u * v, 3, 0, 6.3);
    c.fill();
  }
}

// a boat of bound reeds, bobbing
function boat(c: Ctx, x: number, bob: number) {
  c.save();
  c.translate(x, WATER + bob);

  c.fillStyle = '#c9a85a';
  c.beginPath();
  c.moveTo(-96, -86);
  c.quadraticCurveTo(-74, -30, -50, -30);
  c.lineTo(50, -30);
  c.quadraticCurveTo(74, -30, 96, -86);
  c.quadraticCurveTo(92, 4, 44, 10);
  c.lineTo(-44, 10);
  c.quadraticCurveTo(-92, 4, -96, -86);
  c.fill();
  box(c, 'rgba(255,240,200,.3)', -50, -30, 100, 2.5);

  c.strokeStyle = '#8a6a2c';
  c.lineWidth = 2.2;
  c.beginPath();
  for (const binding of [-78, -56, -28, 0, 28, 56, 78]) {
    const up = Math.max(0, Math.abs(binding) - 50) * 1.3;
    c.moveTo(binding, -30 - up);
    c.lineTo(binding, 8 - Math.abs(binding) * 0.08);
  }
  c.stroke();
  c.restore();
}

function ferryOnWater(c: Ctx, d: Obstacle, pit: Pit, t: number) {
  const { from, to } = pit;
  const near = from + BERTH;
  const far = to - BERTH;
  const at = far + (near - far) * d.o + (far - near) * d.ride;

  box(c, shade(c, 0, WATER, 0, WATER + 300, ['#2c9299', '#08303c']), from, WATER, to - from, 350);
  rope(c, pit, 30 - 22 * d.o);
  boat(c, at, Math.sin(t * 1.6 + d.x) * 2.5);

  // the surface over the hull, and light running on it
  box(c, 'rgba(44,146,153,.7)', from, WATER - 1, to - from, 12);
  c.fillStyle = 'rgba(214,246,240,.4)';
  for (let j = 0; j < 8; j++) {
    c.fillRect(from + ((j * 83 + t * 14) % (to - from - 24)), WATER + 2 + (j % 3) * 6, 22, 1.5);
  }
}

// A reed boat on the water of its pit, under the rope it is drawn along. It waits across and comes when the way is won.
export const ferry: ObstacleDef = {
  pit: 520,
  flat: true,

  chasm(c, d, pit, t) {
    abyss(c, pit, '#0c4a54');
    ferryOnWater(c, d, pit, t);
  },
};
