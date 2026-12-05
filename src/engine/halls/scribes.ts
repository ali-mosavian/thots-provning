import type { Ctx, Hall, HallKit } from '../types.ts';
import { box, disc, shape } from '../brush.ts';
import { sealed } from './sealed.ts';

// a desk with a sheet of papyrus half written, the palette and the lamp
function desk(c: Ctx, x: number, i: number, k: HallKit) {
  box(c, '#6b4a2a', x - 62, k.F - 66, 124, 8);
  box(c, '#553820', x - 54, k.F - 58, 8, 58);
  box(c, '#553820', x + 46, k.F - 58, 8, 58);

  shape(c, '#e3d2a4', [
    [x - 20, k.F - 66],
    [x + 44, k.F - 66],
    [x + 44, k.F - 22],
    [x + 34, k.F - 16],
    [x - 20, k.F - 22],
  ]);
  c.strokeStyle = 'rgba(70,40,20,.6)';
  c.lineWidth = 1.3;
  for (let j = 0; j < 6; j++) {
    k.glyph(c, (k.hash(i, j) * 8) | 0, x - 8 + (j % 3) * 20, k.F - 54 + ((j / 3) | 0) * 19, 5);
  }

  box(c, '#3a2a1c', x - 52, k.F - 74, 24, 8);
  disc(c, '#b5452c', x - 45, k.F - 70, 3);
  disc(c, '#16110e', x - 35, k.F - 70, 3);
  shape(c, '#8a6238', [
    [x + 20, k.F - 66],
    [x + 46, k.F - 66],
    [x + 40, k.F - 76],
    [x + 26, k.F - 76],
  ]);
}

// three shelves of rolled papyrus, seen end on
function shelves(c: Ctx, x: number, i: number, k: HallKit) {
  box(c, '#2e2118', x - 74, -78, 148, 150);
  c.strokeStyle = '#6b4a2a';
  c.lineWidth = 4;
  c.strokeRect(x - 74, -78, 148, 150);

  for (let s = 0; s < 3; s++) {
    const y = -30 + s * 50;
    box(c, '#7a5632', x - 72, y, 144, 6);

    for (let j = 0; j < 6; j++) {
      if (k.hash(i * 7 + s, j) <= 0.22) continue;
      const px = x - 58 + j * 23;
      const r = 8 + 2 * k.hash(j, i + s);
      disc(c, '#e3d2a4', px, y - r, r);
      disc(c, '#b89f6c', px, y - r, r * 0.38);
    }
  }
}

// Skrivarnas sal: shelves of papyrus, and the desks where the scribes left their lamps burning.
export const scribes: Hall = {
  ...sealed,
  stone: [198, 160, 106],
  mortar: '#6a4a2c',
  frieze: '#b4905a',
  band: '#b5452c',
  plinth: [150, 112, 74],
  night: [28, 20, 26],
  glow: [255, 214, 150],

  bay(c, { x, i }, k) {
    if (i % 2) desk(c, x, i, k);
    else shelves(c, x, i, k);
  },
  light(_c, { x, i }, k) {
    if (i % 2) {
      k.spot(x + 33, k.F - 96, 230, [
        [0, 'rgba(255,214,150,.75)'],
        [1, 'rgba(160,80,20,0)'],
      ]);
    }
  },
  glint(_c, { x, i }, k) {
    if (i % 2) k.flame(x + 33, k.F - 78, 0.32, 0, k.t + x);
  },
};
