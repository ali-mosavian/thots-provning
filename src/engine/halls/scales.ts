import type { Ctx, Hall } from '../types.ts';
import { box, disc, line, shade } from '../brush.ts';
import { daylight, opening, reveal, SILL } from './opening.ts';
import { GOLD, sealed } from './sealed.ts';

const WINDOW = 96;

// a small balance on a pedestal, the feather on one pan
function balance(c: Ctx, x: number, F: number) {
  box(c, '#2b2e4a', x - 34, F - 34, 68, 34);
  box(c, GOLD, x - 34, F - 37, 68, 3);
  box(c, GOLD, x - 3, F - 150, 6, 114);
  box(c, GOLD, x - 58, F - 150, 116, 5);
  disc(c, GOLD, x, F - 153, 7);

  for (const s of [-1, 1]) {
    const px = x + s * 52;
    line(c, 'rgba(216,169,74,.8)', 1.4, [
      [px - 17, F - 96],
      [px, F - 146],
      [px + 17, F - 96],
    ]);
    c.fillStyle = GOLD;
    c.beginPath();
    c.arc(px, F - 96, 18, 0, Math.PI);
    c.fill();
  }

  disc(c, '#b5452c', x - 52, F - 103, 8);
  c.fillStyle = '#f4f0e2';
  c.beginPath();
  c.ellipse(x + 52, F - 110, 5, 15, 0.35, 0, 6.3);
  c.fill();
}

// Vågens sal: the top of the pyramid, dark stone and gold under the night sky.
export const scales: Hall = {
  ...sealed,
  stone: [98, 104, 142],
  mortar: '#23263f',
  frieze: '#343a63',
  edge: '#8a6f33',
  ink: 'rgba(232,190,96,.85)',
  band: GOLD,
  trim: '#fff0b0',
  plinth: [72, 76, 108],
  rock: '#0e0f1c',
  seam: '#1b1d31',
  night: [20, 24, 60],
  glow: [156, 176, 255],

  // a star and a feather, turn about
  sign(c, i, x, y) {
    c.beginPath();
    if (i % 2) {
      for (let a = 0; a < 5; a++) {
        const u = a * Math.PI * 0.4 - Math.PI / 2;
        c.moveTo(x, y);
        c.lineTo(x + 11 * Math.cos(u), y + 11 * Math.sin(u));
      }
    } else {
      c.moveTo(x, y + 12);
      c.lineTo(x, y - 8);
      c.moveTo(x, y + 6);
      c.quadraticCurveTo(x - 9, y - 2, x, y - 12);
      c.quadraticCurveTo(x + 9, y - 2, x, y + 6);
    }
    c.stroke();
  },

  // a balance, and a window on the night with its moon, turn about
  bay(c, { x, i }, k) {
    if (i % 2) return balance(c, x, k.F);
    opening(c, x, WINDOW, k, '#8a6f33', (top, h) => {
      box(c, shade(c, 0, top, 0, SILL, ['#05061c', '#1a2058']), x - WINDOW / 2, top, WINDOW, h);
      disc(c, '#f4f0d8', x + 14, top + 44, 12);
      disc(c, '#080a26', x + 20, top + 40, 11);
    });
  },

  light(c, { x, i }, k) {
    if (i % 2) {
      k.spot(x, k.F - 110, 170, [
        [0, 'rgba(255,214,130,.4)'],
        [1, 'rgba(120,80,20,0)'],
      ]);
      return;
    }
    daylight(c, x, WINDOW, k, 0.9);
    k.spot(x, 0, 260, [
      [0, 'rgba(130,155,255,.55)'],
      [1, 'rgba(30,40,120,0)'],
    ]);
  },

  // stars in the window
  glint(c, { x, i }, k) {
    if (i % 2) return;
    const { top, h } = reveal(k);
    for (let j = 0; j < 16; j++) {
      const a = 0.35 + 0.65 * Math.abs(Math.sin(k.t * (0.6 + k.hash(j, i)) + j));
      c.fillStyle = `rgba(220,230,255,${a})`;
      c.fillRect(x - 42 + 84 * k.hash(i + 3, j), top + 10 + (h - 20) * k.hash(j, i + 11), 1.8, 1.8);
    }
  },
};
