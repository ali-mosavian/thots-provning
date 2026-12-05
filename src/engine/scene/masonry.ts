import type { Ctx, Hall } from '../types.ts';
import { box, rgb } from '../brush.ts';
import { hash } from './math.ts';

/** Laid blocks in the hall's courses, each a shade of its own with a lit upper edge; `dim` darkens them. */
export function courses(c: Ctx, hall: Hall, xa: number, xb: number, ya: number, yb: number, dim = 1): void {
  const { course, brick } = hall;

  for (let j = Math.floor(ya / course); j * course < yb; j++) {
    const y = j * course;
    const offset = (((j + 1) & 1) * brick) / 2;

    for (let i = Math.floor((xa - offset) / brick); i * brick + offset < xb; i++) {
      const x = i * brick + offset;
      const shade = (0.9 + 0.2 * hash(i, j + 3)) * dim;
      box(c, rgb(hall.stone, shade), x + 1, y + 1, brick - 2, course - 2);
      box(c, `rgba(255,240,210,${0.16 * dim})`, x + 1, y + 1, brick - 2, 1.4);
    }
  }
}
