// The method registry. A new method is a new file plus one entry in this list.
import { add, add3 } from './add.ts';
import { sub } from './sub.ts';
import { mul, mulsteps } from './mul.ts';
import { div, rest, longdiv } from './div.ts';
import { eq } from './eq.ts';
import { word, story1 } from './word.ts';
import { place, line, headadd, headsub, times, divfact, eq1 } from './number.ts';
import { clock, day24, timediff, timeunits } from './time.ts';
import { chart, mean } from './stats.ts';
import { shift, zerosM, roundM, estimate, share, eq4 } from './round.ts';
import { ruler, shapes, perimeter, area } from './geometry.ts';
import { length, lensum, volume, volsum, weight, wsum } from './units.ts';
import type { Method, Problem } from './types.ts';

// prettier-ignore
const ALL: Method[] = [
  add, add3, sub, mul, mulsteps, div, rest, longdiv, eq, word,
  place, line, headadd, headsub, times, divfact, eq1, story1,
  clock, day24, timediff, timeunits, chart, mean,
  shift, zerosM, roundM, estimate, share, eq4,
  ruler, length, lensum, shapes, perimeter, area,
  volume, volsum, weight, wsum,
];

export const METHODS: ReadonlyMap<string, Method> = new Map(ALL.map(m => [m.id, m]));

function method(id: string): Method {
  const found = METHODS.get(id);
  if (!found) throw new Error(`Okänd metod: ${id}`);
  return found;
}

function tag(p: Problem | null, skill: string): Problem {
  if (!p) throw new Error(`Metoden ${skill} kan inte bygga den uppgiften`);
  return Object.assign(p, { skill });
}

export function make(id: string, ...args: unknown[]): Problem {
  // A level script names a method and its numbers as data: only the method knows which numbers it takes.
  const build = method(id).make as (...args: unknown[]) => Problem | null;
  return tag(build(...args), id);
}

export function gen(id: string, level = 0): Problem {
  const levels = method(id).levels;
  const at = Math.max(0, Math.min(levels.length - 1, level));
  return tag(levels[at](), id);
}
