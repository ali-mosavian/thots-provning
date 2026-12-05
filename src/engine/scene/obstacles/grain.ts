import { box } from '../../brush.ts';
import { hash } from '../math.ts';
import { CEIL, FLOOR } from '../measures.ts';
import type { ObstacleDef } from './types.ts';

// A bin of grain filling the passage: it drains away under its seal, so the opening grows from the ceiling.
export const grain: ObstacleDef = {
  gap: d => [CEIL, CEIL + d.o * 300],
  sealY: d => -4 + d.o * 300,

  face(c, d) {
    const x0 = d.x - d.w / 2;
    const top = CEIL + d.o * 300;
    box(c, '#2e2118', x0, CEIL, d.w, 300);

    c.fillStyle = '#d2a94f';
    c.beginPath();
    c.moveTo(x0, FLOOR);
    c.lineTo(x0, top);
    c.quadraticCurveTo(d.x, top + 46 * Math.sin(Math.PI * d.o), x0 + d.w, top);
    c.lineTo(x0 + d.w, FLOOR);
    c.fill();

    for (let i = 0; i < 90; i++) {
      const y = top + 14 + 290 * hash(i, d.n);
      if (y > FLOOR) continue;
      box(c, i % 2 ? '#edcf85' : '#a8802f', x0 + 3 + (d.w - 8) * hash(d.n + 9, i), y, 2.4, 2.4);
    }
  },
};
