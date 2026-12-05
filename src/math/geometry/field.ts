import { rnd, pick } from '../core.ts';

// The sides of a field that is wider than it is high, but not so long that its drawing becomes a strip.
export const field = (lo: number, hi: number): [w: number, h: number] =>
  pick<[number, number]>(
    () => [rnd(lo + 1, hi), rnd(lo, hi - 1)],
    ([w, h]) => w > h && w < 3.2 * h,
  );
