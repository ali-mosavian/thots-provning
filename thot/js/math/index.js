// The method registry. A new method is a new file plus one entry in this list.
import { add, add3 } from './add.js';
import { sub } from './sub.js';
import { mul, mulsteps } from './mul.js';
import { div, rest, longdiv } from './div.js';
import { eq } from './eq.js';
import { word, story1 } from './word.js';
import { place, line, headadd, headsub, times, divfact, eq1 } from './number.js';
import { clock, day24, timediff, timeunits } from './time.js';
import { chart, mean } from './stats.js';
import { shift, zerosM, roundM, estimate, share, eq4 } from './round.js';
import { ruler, shapes, perimeter, area } from './geometry.js';
import { length, lensum, volume, volsum, weight, wsum } from './units.js';

export const METHODS = new Map([add, add3, sub, mul, mulsteps, div, rest, longdiv, eq, word,
  place, line, headadd, headsub, times, divfact, eq1, story1, clock, day24, timediff, timeunits, chart, mean,
  shift, zerosM, roundM, estimate, share, eq4, ruler, length, lensum, shapes, perimeter, area, volume, volsum, weight, wsum].map(m => [m.id, m]));

const method = id => METHODS.get(id) ?? (() => { throw new Error(`Okänd metod: ${id}`); })();
const tag = (p, skill) => { if (!p) throw new Error(`Metoden ${skill} kan inte bygga den uppgiften`); return Object.assign(p, { skill }); };

export const make = (id, ...args) => tag(method(id).make(...args), id);
export function gen(id, level = 0) {
  const L = method(id).levels;
  return tag(L[Math.max(0, Math.min(L.length - 1, level))](), id);
}
