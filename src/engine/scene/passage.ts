// One level stretch of passage, seen from the side and not yet lit: rock, the laid back wall with its frieze and
// plinth, what the hall stands in its bays, Thot's panel, the blocks, the pits and the stairs.
import type { Ctx, Hall, HallKit } from '../types.ts';
import { box, rgb, shade } from '../brush.ts';
import { drawBlocks, drawFixtures, drawPits } from './blocks.ts';
import { ibis, ibisEye } from './carvings.ts';
import { baysIn, type Corridor } from './corridor.ts';
import { courses } from './masonry.ts';
import { hash } from './math.ts';
import { CEIL, FLOOR, WALLX } from './measures.ts';
import { drawStairs } from './stairs.ts';

const SEAM = 96; // between the seams of the rock
const SIGN = 58; // between the signs of the frieze

export function drawPassage(
  c: Ctx,
  corridor: Corridor,
  kit: HallKit,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  t: number,
): void {
  const { hall } = corridor;

  rock(c, hall, x0, x1, y0, y1);
  box(c, hall.mortar, x0, CEIL, x1 - x0, 300);
  courses(c, hall, x0, x1, CEIL + 50, FLOOR - 50);
  frieze(c, hall, kit, x0, x1);
  plinth(c, hall, x0, x1);

  for (const bay of baysIn(corridor.bays, x0, x1)) {
    c.save();
    hall.bay(c, bay, kit);
    c.restore();
    c.lineCap = 'round';
  }
  drawFixtures(c, corridor);
  thotsPanel(c);
  drawBlocks(c, corridor);
  edges(c, x0, x1);
  drawPits(c, corridor, t);
  drawStairs(c, corridor, x0, x1, y0, y1);
}

// the rock around the passage, in great seamed blocks above and below it
function rock(c: Ctx, hall: Hall, x0: number, x1: number, y0: number, y1: number) {
  box(c, hall.rock, x0, y0, x1 - x0, y1 - y0);

  c.strokeStyle = hall.seam;
  c.lineWidth = 1.6;
  c.beginPath();
  for (let r = 0; r < 8; r++) {
    for (const s of [-1, 1]) {
      const y = s < 0 ? CEIL - 14 - r * SEAM : FLOOR + 16 + r * SEAM;
      if (y < y0 - 100 || y > y1 + 100) continue;

      c.moveTo(x0, y);
      c.lineTo(x1, y);
      for (let i = Math.floor(x0 / 190) - 1; i * 190 < x1; i++) {
        const x = i * 190 + (r % 2) * 95;
        c.moveTo(x, y);
        c.lineTo(x, y + s * SEAM);
      }
    }
  }
  c.stroke();
}

// the frieze of signs: each cut dark, with a lit edge beside it
function frieze(c: Ctx, hall: Hall, kit: HallKit, x0: number, x1: number) {
  box(c, hall.frieze, x0, CEIL, x1 - x0, 50);
  c.fillStyle = hall.edge;
  c.fillRect(x0, CEIL + 46, x1 - x0, 2.5);
  c.fillRect(x0, CEIL + 5, x1 - x0, 1.5);

  c.lineWidth = 2;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  for (let i = Math.floor(x0 / SIGN); i * SIGN < x1; i++) {
    const x = i * SIGN + 29;
    c.strokeStyle = 'rgba(255,236,200,.22)';
    hall.sign(c, i, x + 0.8, CEIL + 26.8, kit);
    c.strokeStyle = hall.ink;
    hall.sign(c, i, x, CEIL + 26, kit);
  }
}

// the plinth with a band of the hall's colour
function plinth(c: Ctx, hall: Hall, x0: number, x1: number) {
  for (let i = Math.floor(x0 / 150); i * 150 < x1; i++) {
    box(c, rgb(hall.plinth, 0.9 + 0.2 * hash(i, 5)), i * 150 + 1, 101, 148, 49);
  }
  box(c, hall.band, x0, 104, x1 - x0, 6);
  box(c, hall.trim, x0, 112.5, x1 - x0, 1.5);
}

// Thot's wall: the panel he is carved in, asleep
function thotsPanel(c: Ctx) {
  box(c, '#dbc9a3', WALLX - 200, -96, 400, 192);
  c.strokeStyle = 'rgba(70,50,28,.55)';
  c.lineWidth = 2;
  c.strokeRect(WALLX - 192, -88, 384, 176);
  c.lineWidth = 1;
  c.strokeRect(WALLX - 186, -82, 372, 164);

  c.lineWidth = 1.8;
  c.save();
  c.translate(0.8, 0.8);
  c.strokeStyle = 'rgba(255,240,210,.3)';
  ibis(c, 1);
  ibisEye(c, 0);
  c.restore();
  c.strokeStyle = 'rgba(74,52,28,.5)';
  ibis(c, 1);
  ibisEye(c, 0);
}

// ceiling and floor edges with shadow
function edges(c: Ctx, x0: number, x1: number) {
  const w = x1 - x0;
  box(c, shade(c, 0, CEIL, 0, CEIL + 70, ['rgba(16,8,4,.5)', 'rgba(16,8,4,0)']), x0, CEIL, w, 70);
  box(c, shade(c, 0, FLOOR - 50, 0, FLOOR, ['rgba(16,8,4,0)', 'rgba(16,8,4,.45)']), x0, FLOOR - 50, w, 50);
  box(c, '#4f4032', x0, CEIL - 14, w, 14);
  box(c, '#cdb68c', x0, FLOOR, w, 5);
  box(c, '#7c6a4e', x0, FLOOR + 5, w, 11);
}
