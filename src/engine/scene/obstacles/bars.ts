import { CEIL, FLOOR } from '../measures.ts';
import type { ObstacleDef } from './types.ts';

// A grille of five spiked bars that lifts.
export const bars: ObstacleDef = {
  sheer: true,

  face(c, d) {
    const x0 = d.x - d.w / 2;
    c.translate(0, -d.o * 300);

    for (let i = 0; i < 5; i++) {
      const x = x0 + 6 + (i * (d.w - 20)) / 4;
      c.fillStyle = '#4b3b2a';
      c.fillRect(x, CEIL, 8, 290);
      c.fillStyle = 'rgba(255,225,170,.3)';
      c.fillRect(x, CEIL, 2, 290);

      c.fillStyle = '#4b3b2a';
      c.beginPath();
      c.moveTo(x, FLOOR - 10);
      c.lineTo(x + 4, FLOOR);
      c.lineTo(x + 8, FLOOR - 10);
      c.fill();
    }

    c.fillStyle = '#5d4a33';
    for (const y of [-122, -9, 100]) c.fillRect(x0, y, d.w, 10);
  },
};
