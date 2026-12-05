import type { Bay, Ctx, Hall, HallKit, Point } from '../types.ts';
import { box, disc, line, shade, shape } from '../brush.ts';
import { daylight, opening, SILL } from './opening.ts';
import { sealed } from './sealed.ts';

const widthOf = (bay: Bay) => Math.min(bay.w - 60, 280);

function palm(c: Ctx, x: number, y: number, s: number) {
  line(c, '#6a4a2a', 3 * s, [
    [x, y],
    [x + 5 * s, y - 40 * s],
  ]);

  const fronds = [
    [-22, -6],
    [-16, -22],
    [2, -26],
    [20, -18],
    [24, -2],
  ];
  c.strokeStyle = '#2e5a3a';
  c.lineWidth = 2.4 * s;
  c.beginPath();
  for (const [dx, dy] of fronds) {
    c.moveTo(x + 5 * s, y - 40 * s);
    c.quadraticCurveTo(
      x + (5 + dx * 0.6) * s,
      y + (-46 + dy * 0.7) * s,
      x + (5 + dx) * s,
      y + (-40 + dy + 14) * s,
    );
  }
  c.stroke();
}

// sky over two pyramids, the river, and the fields the rope stretchers measure
function riverView(c: Ctx, x: number, w: number, i: number, k: HallKit, top: number) {
  const left = x - w / 2;
  box(c, shade(c, 0, top, 0, 22, ['#2f7f95', '#a5d6c8', '#f6d7a0']), left, top, w, 22 - top);
  disc(c, '#fff3c8', x - w * 0.24, 2, 15);

  const pyramids = [
    [0.2, 1],
    [0.37, 0.6],
  ];
  for (const [dx, s] of pyramids) {
    shape(c, '#c79a6e', [
      [x + w * dx - 46 * s, 22],
      [x + w * dx, 22 - 44 * s],
      [x + w * dx + 46 * s, 22],
    ]);
  }

  box(c, '#58aeb0', left, 22, w, 26);
  c.fillStyle = 'rgba(255,255,255,.4)';
  for (let j = 0; j < 6; j++) c.fillRect(left + ((j * 53 + k.t * 5 + i * 17) % w), 26 + j * 3.6, 16, 1.4);

  box(c, '#86a558', left, 48, w, 60);
  c.strokeStyle = 'rgba(60,90,40,.45)';
  c.lineWidth = 1.4;
  c.beginPath();
  for (let y = 58; y < 100; y += 9) {
    c.moveTo(left, y);
    c.lineTo(x + w / 2, y + 3);
  }
  c.stroke();

  palm(c, x - w * 0.38, 50, 1);
  palm(c, x - w * 0.08, 49, 0.7);

  // the rope of twelve knots, pegged out as a right angle
  const a: Point = [x - w * 0.12, 90];
  const b: Point = [x + w * 0.34, 90];
  const d: Point = [x + w * 0.34, 58];
  line(c, '#f3e6bd', 2, [a, b, d, a]);
  for (const p of [a, b, d]) box(c, '#5a3d22', p[0] - 2, p[1] - 9, 4, 10);
}

function papyrusColumn(c: Ctx, cx: number, k: HallKit) {
  const shaft = shade(c, cx - 11, 0, cx + 11, 0, ['#e2cfa2', '#cdb68c', '#9c8763']);
  box(c, shaft, cx - 11, k.C + 78, 22, SILL - k.C - 78);
  shape(c, '#d9c592', [
    [cx - 11, k.C + 78],
    [cx - 19, k.C + 52],
    [cx + 19, k.C + 52],
    [cx + 11, k.C + 78],
  ]);
  box(c, '#3f8f6a', cx - 11, k.C + 82, 22, 4);
  box(c, '#2f5ea8', cx - 11, k.C + 90, 22, 3);
}

// Repsträckarnas sal: open between its columns to the river and the fields.
export const fields: Hall = {
  ...sealed,
  stone: [208, 188, 150],
  mortar: '#6d6a50',
  frieze: '#c2b382',
  edge: '#6d6a50',
  band: '#3f8f6a',
  trim: '#f0e2b6',
  plinth: [156, 144, 106],
  rock: '#1c2426',
  seam: '#28322f',
  night: [40, 60, 64],
  glow: [196, 238, 222],

  // a wave with an eye in it
  sign(c, _i, x, y) {
    c.beginPath();
    c.moveTo(x - 29, y);
    c.quadraticCurveTo(x - 14, y - 8, x, y);
    c.quadraticCurveTo(x + 14, y + 8, x + 29, y);
    c.moveTo(x + 3.5, y);
    c.arc(x, y, 3.5, 0, 6.3);
    c.stroke();
  },

  bay(c, bay, k) {
    const { x, i } = bay;
    const w = widthOf(bay);
    opening(c, x, w, k, '#cdb68c', top => riverView(c, x, w, i, k, top));
    // a papyrus column on either side
    for (const s of [-1, 1]) papyrusColumn(c, x + s * (w / 2 + 22), k);
  },

  light(c, bay, k) {
    daylight(c, bay.x, widthOf(bay), k, 0.95);
    k.spot(bay.x, 10, 330, [
      [0, 'rgba(170,225,210,.55)'],
      [1, 'rgba(60,120,110,0)'],
    ]);
  },
};
