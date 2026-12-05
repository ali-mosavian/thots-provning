// Våning 5 och 6 · Enheter: length, volume and weight share one way of thinking. A smaller unit needs
// more of them, and numbers are only added once they are in the same unit.
import { rnd, any, pick } from './core.ts';
import { per, type UnitKind } from './units/kinds.ts';
import { mkMixed, mkUnit } from './units/convert.ts';
import { mkBalance, mkUnitSum } from './units/sum.ts';
import type { Method, PlusMinus, Problem } from './types.ts';

export { mkUnit, mkMixed, mkUnitSum, mkBalance };

// The larger unit i and the smaller unit j of a kind, counted from its largest.
type Pair = [i: number, j: number];
// A pair, and the range the amount of the smaller unit is drawn from.
type SumPair = [i: number, j: number, lo: number, hi: number];
// The numbers a maker takes after its kind of unit.
type AfterKind<F> = F extends (kind: UnitKind, ...rest: infer Rest) => unknown ? Rest : never;

const OPS: PlusMinus[] = ['+', '−'];

// What is left over beside the whole large ones: a multiple of five where a hundred or more make one.
const leftOver = (f: number): number => (f >= 100 ? 5 * rnd(1, f / 5 - 1) : rnd(1, f - 1));

// The small part to join on. Of hundredths it is a single digit: 2 m 5 cm is easily written as 250 cm.
function smallPart(f: number): number {
  if (f == 100) return rnd(2, 9);
  return f >= 100 ? 50 * rnd(1, f / 50 - 1) : rnd(1, f - 1);
}

interface UnitPairs {
  // changed to a smaller unit
  down: Pair[];
  // split into whole large ones and the rest
  split: Pair[];
  // changed over many steps
  far: Pair[];
}

// Changing unit, for one kind.
function unit(id: string, kind: UnitKind, { down, split, far }: UnitPairs): Method {
  return {
    id,
    make: (...args: AfterKind<typeof mkUnit>) => mkUnit(kind, ...args),
    levels: [
      () => {
        const [i, j] = any(down);
        return mkUnit(kind, i, j, rnd(2, 9));
      },
      () => {
        const [i, j] = any(split);
        const f = per(kind, i, j);
        return rnd(0, 1)
          ? mkUnit(kind, i, j, rnd(2, 9), true, true)
          : mkMixed(kind, i, j, rnd(1, 6), leftOver(f));
      },
      () => {
        const [i, j] = any(far);
        const f = per(kind, i, j);
        const tasks: (() => Problem)[] = [
          () => mkUnit(kind, i, j, rnd(2, 9), false, true),
          () => mkMixed(kind, i, j, rnd(1, 6), smallPart(f), true),
        ];
        return any(tasks)();
      },
    ],
  };
}

// Adding and taking away in two units, for one kind.
function sum(id: string, kind: UnitKind, pairs: SumPair[]): Method {
  return {
    id,
    make: (...args: AfterKind<typeof mkUnitSum>) => mkUnitSum(kind, ...args),
    levels: [
      () => {
        const [i, j, lo, hi] = any(pairs);
        return mkUnitSum(kind, i, j, rnd(2, 6), rnd(lo, hi));
      },
      () => {
        const [i, j, lo, hi] = any(pairs);
        return mkUnitSum(kind, i, j, rnd(2, 6), rnd(lo, hi), any(OPS), true);
      },
      () => {
        const [i, j, lo, hi] = any(pairs);
        const f = per(kind, i, j);
        const a = rnd(2, 6);
        // never a whole number of the large unit, so that something is left over
        const b = pick(
          () => rnd(lo, hi),
          b => b % f != 0,
        );
        return mkUnitSum(kind, i, j, a, b, '−', true, true);
      },
    ],
  };
}

// prettier-ignore
export const length = unit('length', 'length', {
  down: [[2, 4], [2, 3], [4, 5], [3, 4]],
  split: [[2, 4], [4, 5]],
  far: [[1, 2], [0, 1], [2, 4]],
});
// prettier-ignore
export const lensum = sum('lensum', 'length', [[2, 4, 15, 95], [4, 5, 2, 9], [2, 3, 2, 9]]);

// prettier-ignore
export const volume = unit('volume', 'volume', {
  down: [[0, 1], [1, 2], [2, 3], [0, 2]],
  split: [[0, 1], [0, 2]],
  far: [[0, 3], [0, 2], [1, 3]],
});
// prettier-ignore
export const volsum = sum('volsum', 'volume', [[0, 1, 2, 9], [0, 2, 15, 95], [1, 2, 2, 9]]);

// prettier-ignore
export const weight = unit('weight', 'weight', {
  down: [[1, 3], [1, 2], [2, 3]],
  split: [[1, 3], [1, 2]],
  far: [[0, 1], [1, 3], [2, 3]],
});
// prettier-ignore
const scales = sum('wsum', 'weight', [[1, 3, 150, 950], [1, 2, 2, 9], [2, 3, 20, 95]]);

export const wsum: Method = {
  ...scales,
  levels: [
    scales.levels[0],
    scales.levels[1],
    () => (rnd(0, 1) ? scales.levels[2]() : mkBalance(rnd(1, 3), 50 * rnd(3, 17))),
  ],
};
