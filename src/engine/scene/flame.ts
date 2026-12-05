import type { Ctx } from '../types.ts';
import { halo } from '../brush.ts';

// three tongues, one inside the other: half its width and its height at size 1
const TONGUES = [
  { col: 'rgba(255,96,24,.5)', w: 15, h: 46 },
  { col: 'rgba(255,176,56,.75)', w: 10, h: 33 },
  { col: 'rgba(255,246,214,.95)', w: 5.5, h: 18 },
];

/** A flame standing on (x, y) at size s, bent by `lean` (-1..1), with its glow. */
export function flame(c: Ctx, x: number, y: number, s: number, lean: number, t: number): void {
  TONGUES.forEach((tongue, i) => {
    const w = tongue.w * s;
    const h = tongue.h * s * (1 + 0.08 * Math.sin(t * 9 + i * 2));
    const tip = lean * h * 0.55 + Math.sin(t * 6.3 + i) * 3 * s;

    c.fillStyle = tongue.col;
    c.beginPath();
    c.moveTo(x - w, y);
    c.bezierCurveTo(x - w, y - h * 0.5, x + tip - w * 0.25, y - h * 0.72, x + tip, y - h);
    c.bezierCurveTo(x + tip + w * 0.3, y - h * 0.6, x + w, y - h * 0.42, x + w, y);
    c.arc(x, y, w, 0, Math.PI);
    c.fill();
  });

  halo(c, x, y - 12 * s, 70 * s, [
    [0, 'rgba(255,190,90,.35)'],
    [1, 'rgba(255,120,30,0)'],
  ]);
}
