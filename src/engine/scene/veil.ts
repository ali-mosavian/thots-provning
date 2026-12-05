import type { Ctx, Point } from '../types.ts';
import { clamp } from '../clock.ts';
import type { Corridor } from './corridor.ts';

const NIGHT = [6, 5, 10];

/** The light of the next floor floods the view from its doorway, at (x, y) on screen, then turns to night. */
export function drawVeil(c: Ctx, { above, fx }: Corridor, [x, y]: Point, w: number, h: number): void {
  if (!(fx.veil > 0.001)) return;

  const colour = above.glow.map((v, i) => (v + (NIGHT[i] - v) * fx.dusk) | 0).join(',');
  const flood = c.createRadialGradient(x, y, 0, x, y, Math.hypot(w, h) * (0.12 + fx.veil));
  flood.addColorStop(0, `rgba(${colour},${clamp(fx.veil * 1.6)})`);
  flood.addColorStop(1, `rgba(${colour},${fx.veil * fx.veil})`);
  c.fillStyle = flood;
  c.fillRect(0, 0, w, h);
}
