import { box } from '../../brush.ts';
import { glyph } from '../carvings.ts';
import { hash } from '../math.ts';
import { CEIL, FLOOR } from '../measures.ts';
import type { ObstacleDef } from './types.ts';

// A hanging papyrus: it rolls up to its seal and carries it along.
export const scroll: ObstacleDef = {
  sealY: d => Math.min(-4, FLOOR - d.o * 300 - 48),

  face(c, d) {
    const x0 = d.x - d.w / 2;
    const bottom = FLOOR - d.o * 300;
    const roll = 7 + 6 * d.o;

    c.save();
    c.beginPath();
    c.rect(x0, CEIL, d.w, bottom - CEIL);
    c.clip();
    box(c, '#dcc892', x0, CEIL, d.w, 300);

    c.strokeStyle = 'rgba(120,90,40,.2)';
    c.lineWidth = 1;
    c.beginPath();
    for (let y = CEIL + 6; y < FLOOR; y += 9) {
      c.moveTo(x0, y);
      c.lineTo(x0 + d.w, y);
    }
    c.stroke();

    c.strokeStyle = '#a8442a';
    c.lineWidth = 1.6;
    c.strokeRect(x0 + 5, CEIL + 7, d.w - 10, 286);

    // rows of signs, with room left for the seal
    c.strokeStyle = 'rgba(70,40,20,.75)';
    for (let j = 0; j < 7; j++) {
      if (j == 3) continue;
      for (let i = 0; i < 3; i++) {
        glyph(c, (hash(i + d.n * 7, j) * 8) | 0, x0 + 16 + i * 26, CEIL + 30 + j * 40, 8);
      }
    }
    c.restore();

    box(c, '#c9b27c', x0, bottom - 2 * roll, d.w, 2 * roll);
    box(c, 'rgba(255,240,200,.35)', x0, bottom - 2 * roll, d.w, 2);
    box(c, 'rgba(60,36,14,.4)', x0, bottom - 3, d.w, 3);
  },
};
