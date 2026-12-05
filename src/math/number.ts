// Våning 1 · Taluppfattning och huvudräkning: what a digit is worth, the number line, sums and differences
// in the head, and the table read both ways.
import { rnd, pick } from './core.ts';
import { addOrSub, mkEq, mulOrDiv } from './eq.ts';
import type { Method } from './types.ts';

export { mkValue, words, mkWrite, mkSigns, place } from './number/place.ts';
export { mkLine, line } from './number/line.ts';
export { mkHeadAdd, headadd, mkHeadSub, headsub } from './number/head.ts';
export { mkTimes, times, mkDivFact, divfact } from './number/times.ts';

// Vågen: the same balance as on the floors above, with numbers small enough for the head.
export const eq1: Method = {
  id: 'eq1',
  make: mkEq,
  levels: [
    () => pick(() => addOrSub(rnd(3, 9), rnd(3, 9))),
    () => pick(() => mulOrDiv(rnd(2, 9), rnd(2, 9))),
  ],
};
