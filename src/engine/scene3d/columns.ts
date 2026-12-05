// Columns against both walls, with a base and a flaring capital, and jars left at the foot of some.
import type { Plan } from '../types.ts';
import { hash } from '../scene/math.ts';
import { WALLX } from '../scene/measures.ts';
import { pitOf, pitsOf } from './blocks.ts';
import { DEPTH, HALF, MIDDLE, ROOF, TALL } from './measures.ts';
import type { Site } from './site.ts';
import { T } from './three.ts';

const EVERY = 450;
const RADIUS = 28;

// a jar's outline from its foot up, as radius and height
const JAR = [
  [0, 0],
  [9, 0],
  [14, 7],
  [17, 21],
  [15, 34],
  [9, 45],
  [7, 51],
  [10, 57],
  [11, 59],
];

function column({ put, box, mat }: Site, x: number, z: number, r: number) {
  put(new T.CylinderGeometry(r * 0.86, r, TALL - 78, 20), mat.pillar, x, MIDDLE - 11, z, true);
  put(new T.CylinderGeometry(r * 1.2, r * 1.3, 28, 20), mat.pillar, x, -HALF + 14, z, true);
  put(new T.CylinderGeometry(r * 1.55, r * 0.9, 34, 20), mat.pillar, x, ROOF - 33, z, true);
  box(r * 3.3, 16, r * 3.3, mat.pillar, x, ROOF - 8, z, true);
}

function jar({ put, mat }: Site, x: number, z: number, size: number) {
  const outline = JAR.map(([r, y]) => new T.Vector2(r * size, y * size));
  put(new T.LatheGeometry(outline, 16), mat.clay, x, -HALF, z, true).rotation.y = x;
}

/** None stands at a pit, in a doorway's wall, or before Thot's panel. */
export function standColumns(site: Site, { doors, gate }: Plan): void {
  const pits = pitsOf(doors);
  const clear = (x: number, by: number) => !pits.some(pit => x > pit.from - by && x < pit.to + by);
  const inDoorway = (x: number) => [...doors, gate].some(d => !pitOf(d) && Math.abs(d.x - x) < 130);

  for (let x = 250, k = 0; x < gate.x - 120; x += EVERY, k++) {
    if (!clear(x, 50) || Math.abs(x - WALLX) < 290 || inDoorway(x)) continue;

    for (const side of [-1, 1]) column(site, x, side * (DEPTH - 30), RADIUS);

    for (let j = 0; j < 3; j++) {
      if (hash(k, j + 40) > 0.5 && Math.abs(x + j * 50 + 60 - WALLX) > 260) {
        jar(site, x + (j - 1) * 50 + 110, -DEPTH + 34 + 30 * hash(k, j + 50), 0.9 + 0.8 * hash(k, j + 60));
      }
    }
  }
}
