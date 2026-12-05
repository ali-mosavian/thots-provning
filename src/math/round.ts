// Våning 4 · Numerisk räkning: times and divided by ten, hundred, thousand; numbers ending in zeros;
// rounding; estimates; shares.
import { rnd, any, pick } from './core.ts';
import { addOrSub, mkEq, mulOrDiv } from './eq.ts';
import type { Method } from './types.ts';

export { mkShift, mkShiftBy, shift } from './round/shift.ts';
export { mkZeros, mkZeroDiv, zerosM } from './round/zeros.ts';
export { mkRound, roundM } from './round/rounding.ts';
export { mkEstimate, mkCheck, estimate } from './round/estimate.ts';
export { mkShare, mkPart, share } from './round/share.ts';

// Vågen with the large round numbers of this floor.
export const eq4: Method = {
  id: 'eq4',
  make: mkEq,
  levels: [
    () => pick(() => addOrSub(50 * rnd(2, 18), 50 * rnd(3, 30))),
    () => pick(() => mulOrDiv(any([10, 20, 30, 40, 50, 100]), any([3, 4, 6, 7, 8, 12, 20, 30, 45]))),
  ],
};
