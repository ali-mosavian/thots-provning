import type { Ctx, HallKit } from '../types.ts';
import { box } from '../brush.ts';

export const SILL = 100;

/** Where an opening is: from under the frieze down to the plinth. */
export function reveal(k: HallKit): { top: number; h: number } {
  const top = k.C + 64;
  return { top, h: SILL - top };
}

// An opening in the wall. `view(top, h)` paints what is seen through it.
export function opening(
  c: Ctx,
  x: number,
  w: number,
  k: HallKit,
  frame: string,
  view: (top: number, h: number) => void,
): void {
  const { top, h } = reveal(k);

  c.save();
  c.beginPath();
  c.rect(x - w / 2, top, w, h);
  c.clip();
  view(top, h);
  box(c, 'rgba(10,8,16,.4)', x - w / 2, top, w, 8);
  box(c, 'rgba(10,8,16,.3)', x - w / 2, top, 7, h);
  c.restore();

  box(c, frame, x - w / 2 - 10, top - 9, 10, h + 9);
  box(c, frame, x + w / 2, top - 9, 10, h + 9);
  box(c, frame, x - w / 2 - 16, top - 9, w + 32, 9);
}

/** The light an opening lets in, on the light map. */
export function daylight(c: Ctx, x: number, w: number, k: HallKit, a: number): void {
  const { top, h } = reveal(k);
  box(c, `rgba(255,255,255,${a})`, x - w / 2, top, w, h);
}
