import type { Ctx, Hall, HallKit, Point } from '../types.ts';
import { box, disc, shape } from '../brush.ts';
import { sealed } from './sealed.ts';

// the shaft of day from a well in the roof down to the floor
const shaftOfDay = (x: number, k: HallKit): Point[] => [
  [x - 52, k.C],
  [x - 2, k.C],
  [x + 92, k.F],
  [x + 2, k.F],
];

function gnomon(c: Ctx, x: number, k: HallKit) {
  box(c, '#8d7757', x + 14, k.F - 12, 62, 12);
  shape(c, '#c9ad74', [
    [x + 30, k.F - 12],
    [x + 36, k.F - 150],
    [x + 45, k.F - 166],
    [x + 54, k.F - 150],
    [x + 60, k.F - 12],
  ]);
  shape(c, 'rgba(40,24,6,.3)', [
    [x + 45, k.F - 166],
    [x + 54, k.F - 150],
    [x + 60, k.F - 12],
    [x + 45, k.F - 12],
  ]);
}

function sunOfBronze(c: Ctx, x: number) {
  disc(c, '#8a6a2c', x + 46, -8, 43);
  disc(c, '#d9a640', x + 46, -8, 38);
  disc(c, '#f3d27c', x + 46, -8, 25);

  c.strokeStyle = 'rgba(90,60,14,.55)';
  c.lineWidth = 2;
  c.beginPath();
  for (let a = 0; a < 16; a++) {
    const u = (a * Math.PI) / 8;
    const p = Math.cos(u);
    const q = Math.sin(u);
    c.moveTo(x + 46 + 28 * p, -8 + 28 * q);
    c.lineTo(x + 46 + 36 * p, -8 + 36 * q);
  }
  c.stroke();
}

// Solens sal: wells in the roof let the day in, and the gnomons tell the hour.
export const sun: Hall = {
  ...sealed,
  stone: [224, 197, 138],
  mortar: '#7a6336',
  frieze: '#dab45e',
  edge: '#8a6a2c',
  band: '#e08a2a',
  trim: '#fff0b0',
  plinth: [192, 160, 102],
  night: [60, 46, 32],
  glow: [255, 236, 168],

  sign(c, _i, x, y) {
    c.beginPath();
    c.arc(x, y, 5, 0, 6.3);
    for (let a = 0; a < 8; a++) {
      const u = (a * Math.PI) / 4;
      const p = Math.cos(u);
      const q = Math.sin(u);
      c.moveTo(x + 8.5 * p, y + 8.5 * q);
      c.lineTo(x + 13 * p, y + 13 * q);
    }
    c.stroke();
  },

  bay(c, { x, i }, k) {
    box(c, '#fff6d8', x - 52, k.C, 50, 50);
    box(c, 'rgba(90,60,14,.5)', x - 55, k.C, 3, 50);
    box(c, 'rgba(90,60,14,.5)', x - 2, k.C, 3, 50);
    if (i % 2) gnomon(c, x, k);
    else sunOfBronze(c, x);
  },

  light(c, { x }, k) {
    shape(c, 'rgba(255,238,180,.62)', shaftOfDay(x, k));
    k.spot(x + 47, k.F - 20, 220, [
      [0, 'rgba(255,232,170,.6)'],
      [1, 'rgba(200,140,40,0)'],
    ]);
  },

  // motes drifting down the shaft of day
  glint(c, { x, i }, k) {
    shape(c, 'rgba(255,236,170,.07)', shaftOfDay(x, k));
    c.fillStyle = 'rgba(255,244,200,.5)';
    for (let j = 0; j < 9; j++) {
      const u = (k.hash(i, j) + k.t * (0.02 + 0.02 * k.hash(j, i))) % 1;
      const y = k.C + 300 * u;
      c.fillRect(x - 46 + 94 * u + 40 * k.hash(j, i + 5), y, 1.6, 1.6);
    }
  },
};
