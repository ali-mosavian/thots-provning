// The few strokes the halls and the scene are painted with.
import type { Ctx, LightStop, Point, Rgb } from './types.ts';

export const rgb = (v: Rgb, k = 1): string => `rgb(${v.map(n => (n * k) | 0)})`;

export function box(c: Ctx, col: string | CanvasGradient, x: number, y: number, w: number, h: number): void {
  c.fillStyle = col;
  c.fillRect(x, y, w, h);
}

export function disc(c: Ctx, col: string, x: number, y: number, r: number): void {
  c.fillStyle = col;
  c.beginPath();
  c.arc(x, y, r, 0, 6.3);
  c.fill();
}

export function trace(c: Ctx, pts: readonly Point[]): void {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
}

export function shape(c: Ctx, col: string, pts: readonly Point[]): void {
  c.fillStyle = col;
  trace(c, pts);
  c.fill();
}

export function line(c: Ctx, col: string, w: number, pts: readonly Point[]): void {
  c.strokeStyle = col;
  c.lineWidth = w;
  trace(c, pts);
  c.stroke();
}

/** A gradient from one point to another through evenly spaced colours. */
export function shade(
  c: Ctx,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  stops: readonly string[],
): CanvasGradient {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
  return g;
}

/** A round glow: the stops run from its middle to its rim at r. */
export function halo(c: Ctx, x: number, y: number, r: number, stops: readonly LightStop[]): void {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  for (const [offset, col] of stops) g.addColorStop(offset, col);
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}

export function context2d(canvas: HTMLCanvasElement): Ctx {
  const c = canvas.getContext('2d');
  if (!c) throw new Error('Den här webbläsaren kan inte rita på en canvas.');
  return c;
}
