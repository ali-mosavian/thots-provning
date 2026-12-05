import type { Ctx, Hall, HallKit } from '../types.ts';
import { box, line, shape } from '../brush.ts';
import { sealed } from './sealed.ts';

function jar(c: Ctx, x: number, F: number, h: number, col: string) {
  const w = h * 0.34;

  c.fillStyle = col;
  c.beginPath();
  c.moveTo(x - w * 0.45, F - h);
  c.bezierCurveTo(x - w * 1.5, F - h * 0.75, x - w * 1.2, F - h * 0.1, x - w * 0.4, F);
  c.lineTo(x + w * 0.4, F);
  c.bezierCurveTo(x + w * 1.2, F - h * 0.1, x + w * 1.5, F - h * 0.75, x + w * 0.45, F - h);
  c.fill();

  box(c, '#5f3620', x - w * 0.62, F - h - 6, w * 1.24, 8);
  line(c, 'rgba(50,24,10,.45)', 2, [
    [x - w * 0.98, F - h * 0.58],
    [x + w * 0.98, F - h * 0.58],
  ]);
  box(c, 'rgba(255,220,180,.16)', x - w * 0.7, F - h * 0.86, w * 0.22, h * 0.6);
}

// a beam under the frieze, on a post with a brace at either end of the bay
function timber(c: Ctx, x: number, w: number, k: HallKit) {
  box(c, '#3e2a1a', x - w / 2, k.C + 50, w, 13);
  box(c, 'rgba(255,220,180,.12)', x - w / 2, k.C + 50, w, 2);

  for (const s of [-1, 1]) {
    box(c, '#4a3220', x + s * (w / 2 - 12) - 8, k.C + 63, 16, 300 - 63 - 50);
    shape(c, '#3e2a1a', [
      [x + s * (w / 2 - 12), k.C + 63],
      [x + s * (w / 2 - 50), k.C + 63],
      [x + s * (w / 2 - 12), k.C + 100],
    ]);
  }
}

// a heap of grain and three sacks
function harvest(c: Ctx, x: number, k: HallKit) {
  shape(c, '#d2a94f', [
    [x - 96, k.F],
    [x - 30, k.F - 62],
    [x + 10, k.F - 48],
    [x + 60, k.F],
  ]);

  const sacks = [
    [36, 0],
    [84, 0],
    [60, -34],
  ];
  for (const [dx, dy] of sacks) {
    c.fillStyle = '#c7a871';
    c.beginPath();
    c.ellipse(x + dx, k.F - 20 + dy, 30, 20, 0, 0, 6.3);
    c.fill();
    box(c, '#8a6a3c', x + dx - 3, k.F - 44 + dy, 6, 7);
  }
}

// Förrådens sal: mud brick under timber, and the harvest stored along the wall.
export const stores: Hall = {
  ...sealed,
  stone: [172, 114, 78],
  mortar: '#4a2c1e',
  course: 25,
  brick: 60,
  frieze: '#8f5e3e',
  edge: '#4a2c1e',
  ink: 'rgba(48,22,10,.7)',
  band: '#d6ad55',
  trim: '#3e2a1a',
  plinth: [124, 86, 60],
  rock: '#1f1614',
  seam: '#2c1f1a',
  night: [34, 19, 15],
  glow: [255, 196, 126],

  // a jar and a sheaf of zigzags, turn about
  sign(c, i, x, y) {
    c.beginPath();
    if (i % 2) {
      c.moveTo(x - 4, y - 10);
      c.lineTo(x + 4, y - 10);
      c.moveTo(x - 3, y - 10);
      c.quadraticCurveTo(x - 13, y + 2, x - 4, y + 11);
      c.lineTo(x + 4, y + 11);
      c.quadraticCurveTo(x + 13, y + 2, x + 3, y - 10);
    } else {
      for (const s of [-7, 0, 7]) {
        c.moveTo(x - 12, y + s + 4);
        c.lineTo(x - 4, y + s - 4);
        c.lineTo(x + 4, y + s + 4);
        c.lineTo(x + 12, y + s - 4);
      }
    }
    c.stroke();
  },

  bay(c, { x, w, i }, k) {
    timber(c, x, w, k);
    if (i % 2) {
      harvest(c, x, k);
    } else {
      jar(c, x - 62, k.F, 128, '#a5603a');
      jar(c, x + 4, k.F, 92, '#b8713f');
      jar(c, x + 62, k.F, 112, '#96542f');
    }
  },
};
