import { sp } from '../core.ts';
import type { StairsPicture } from '../types.ts';

interface Kind {
  // the units from the largest down, and how many of the next one makes one
  units: string[];
  by: number[];
}

export const KINDS = {
  length: { units: ['mil', 'km', 'm', 'dm', 'cm', 'mm'], by: [10, 1000, 10, 10, 10] },
  volume: { units: ['l', 'dl', 'cl', 'ml'], by: [10, 10, 10] },
  weight: { units: ['ton', 'kg', 'hg', 'g'], by: [1000, 10, 100] },
} satisfies Record<string, Kind>;

export type UnitKind = keyof typeof KINDS;

// How many of unit j go into one of the larger unit i.
export const per = (kind: UnitKind, i: number, j: number): number =>
  KINDS[kind].by.slice(i, j).reduce((a, b) => a * b, 1);

// The steps from unit i to unit j, walked down to the smaller unit or up to the larger.
export function stairs(kind: UnitKind, i: number, j: number, down = true): StairsPicture {
  const { units, by } = KINDS[kind];
  const steps = j - i;

  return {
    kind: 'stairs',
    units: units.slice(i, j + 1),
    by: by.slice(i, j),
    from: down ? 0 : steps,
    to: down ? steps : 0,
  };
}

// A larger and a smaller unit of one kind.
export interface UnitPair {
  big: string;
  small: string;
  // how many small make one big, and that said in words
  f: number;
  fact: string;
}

export function unitPair(kind: UnitKind, i: number, j: number): UnitPair {
  const { units } = KINDS[kind];
  const big = units[i];
  const small = units[j];
  const f = per(kind, i, j);

  return { big, small, f, fact: `1 ${big} är ${sp(f)} ${small}.` };
}
