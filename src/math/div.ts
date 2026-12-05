import { rnd, pick } from './core.ts';
import { mkDiv } from './div/short.ts';
import { mkRest } from './div/rest.ts';
import { mkLong } from './div/long.ts';
import type { Method, Problem } from './types.ts';

export { mkDiv, mkRest, mkLong };

// A number that n goes evenly into, and n.
function even(lo: number, hi: number, nlo: number, nhi: number): [number, number] {
  const n = rnd(nlo, nhi);
  return [n * rnd(lo, hi), n];
}

export const div: Method = {
  id: 'div',
  make: mkDiv,
  levels: [
    () =>
      pick(
        () => mkDiv(...even(12, 49, 2, 4)),
        p => p.nc == 1 && p.D.length == 2,
      ),
    () =>
      pick(
        () => mkDiv(...even(101, 333, 2, 4)),
        p => p.D.length == 3,
      ),
    () =>
      pick(
        () => mkDiv(...even(101, 499, 2, 7)),
        p => p.nc >= 1 && p.D.length == 3,
      ),
  ],
};

function withRest(nlo: number, nhi: number): () => Problem {
  return () => {
    const n = rnd(nlo, nhi);
    const q = rnd(2, 9);
    return mkRest(n * q + rnd(1, n - 1), n);
  };
}

export const rest: Method = {
  id: 'rest',
  make: mkRest,
  levels: [withRest(2, 5), withRest(3, 9)],
};

export const longdiv: Method = {
  id: 'longdiv',
  make: mkLong,
  levels: [
    () =>
      pick(
        () => mkLong(...even(12, 49, 2, 5)),
        p => p.D.length == 2,
      ),
    () =>
      pick(
        () => mkLong(...even(101, 333, 2, 6)),
        p => p.D.length == 3,
      ),
  ],
};
