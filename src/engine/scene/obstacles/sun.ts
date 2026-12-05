import type { Ctx, Obstacle } from '../../types.ts';
import { box, halo } from '../../brush.ts';
import { smoothstep } from '../math.ts';
import { CEIL, FLOOR } from '../measures.ts';
import { stoneFace } from './stone.ts';
import type { ObstacleDef } from './types.ts';

const MIRROR = { dx: -135, dy: 78 }; // the mirror, from the gate and from the ceiling
const GILT = ['#e0bd68', '#c79c45', '#94702c'];

// where the mirror hangs, and where the light it throws lands now: on the floor, then on the gate
function thrown(d: Obstacle) {
  const mx = d.x + MIRROR.dx;
  const my = CEIL + MIRROR.dy + d.depth;
  const u = smoothstep(d.pour);
  return { mx, my, tx: mx + 24 + (d.x - d.w / 2 - 4 - mx - 24) * u, ty: d.depth + FLOOR * (1 - u) };
}

// daylight down the well, then from the mirror to where it lands
function ray(c: Ctx, d: Obstacle, col: string, width: number) {
  const { mx, my, tx, ty } = thrown(d);
  c.strokeStyle = col;
  c.lineWidth = width;
  c.beginPath();
  c.moveTo(mx, CEIL + d.depth);
  c.lineTo(mx, my);
  c.lineTo(tx, ty);
  c.stroke();
}

function half(c: Ctx, d: Obstacle, side: -1 | 1) {
  const x0 = d.x - d.w / 2;

  c.save();
  c.translate(0, side * 150 * d.o);
  c.beginPath();
  c.rect(x0, side < 0 ? CEIL : 0, d.w, 150);
  c.clip();

  stoneFace(c, d, GILT);
  c.fillStyle = '#f6dc8e';
  c.beginPath();
  c.arc(d.x, 0, 22, 0, 6.3);
  c.fill();

  c.strokeStyle = 'rgba(90,60,14,.6)';
  c.lineWidth = 2;
  c.beginPath();
  for (let a = 0; a < 12; a++) {
    const u = (a * Math.PI) / 6 + 0.26;
    const p = Math.cos(u);
    const q = Math.sin(u);
    c.moveTo(d.x + 27 * p, 27 * q);
    c.lineTo(d.x + 36 * p, 36 * q);
  }
  c.stroke();

  box(c, 'rgba(40,24,6,.55)', x0, side < 0 ? -2 : 0, d.w, 2);
  c.restore();
}

// A gate of gilded stone that parts in the middle, once the mirror beside it has turned the daylight onto it.
export const sun: ObstacleDef = {
  gap: d => [-150 * d.o, 150 * d.o],
  sealY: d => -84 - 150 * d.o,

  face(c, d) {
    half(c, d, -1);
    half(c, d, 1);
  },

  // a well in the roof beside it, and a mirror of bronze hung in the light
  fixture(c, d) {
    const x = d.x + MIRROR.dx;
    const y = CEIL + MIRROR.dy;
    const lean = -0.5 + 0.9 * d.pour;
    box(c, '#fff6d8', x - 22, CEIL, 44, 50);
    box(c, '#5a4326', x - 1.5, CEIL + 50, 3, MIRROR.dy - 50);

    c.save();
    c.translate(x, y);
    c.rotate(lean);
    box(c, '#8a6a2c', -24, -4, 48, 8);
    box(c, '#f3d27c', -21, -2, 42, 4);
    c.restore();
  },

  // daylight down the well, thrown by the mirror to the floor or to the gate
  light(c, d, spot) {
    const { tx, ty } = thrown(d);
    c.lineCap = 'butt';
    ray(c, d, 'rgba(255,238,180,.7)', 30);
    spot(tx, ty, 150, [
      [0, 'rgba(255,236,170,.8)'],
      [1, 'rgba(200,140,40,0)'],
    ]);
  },

  glow(c, d) {
    const { mx, my } = thrown(d);
    c.save();
    ray(c, d, 'rgba(255,238,180,.16)', 26);
    halo(c, mx, my, 26, [
      [0, 'rgba(255,250,220,.9)'],
      [1, 'rgba(255,210,120,0)'],
    ]);
    c.restore();
  },
};
