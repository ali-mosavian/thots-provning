import type { Pit } from '../types.ts';
import { DEEP, DEPTH, HALF } from './measures.ts';
import { across, type Site } from './site.ts';
import { T } from './three.ts';

/** What lies at the bottom of a pit and lights it from below, as colours. */
export interface Abyss {
  bed: number;
  light: number;
}

/** A pit's four walls, its glowing bed, and the light that wavers up out of it. */
export function digPit(site: Site, pit: Pit, abyss: Abyss): void {
  const { mat, flat, lamp, hot, live } = site;
  const w = pit.to - pit.from;
  const cx = (pit.from + pit.to) / 2;
  const cy = -HALF - DEEP / 2;

  flat(w, DEEP, mat.shaft, cx, cy, -DEPTH);
  flat(w, DEEP, mat.shaft, cx, cy, DEPTH).rotation.y = Math.PI;
  across(flat(2 * DEPTH, DEEP, mat.shaft, pit.to, cy, 0));
  flat(2 * DEPTH, DEEP, mat.shaft, pit.from, cy, 0).rotation.y = Math.PI / 2;

  const bed = new T.MeshBasicMaterial({ color: new T.Color(abyss.bed).multiplyScalar(hot(2.4)) });
  flat(w, 2 * DEPTH, bed, cx, -HALF - DEEP, 0).rotation.x = -Math.PI / 2;

  const below = lamp(abyss.light, 760, cx, -HALF - DEEP * 0.7, 0);
  live.push(t => {
    below.intensity = 2.2 + 0.4 * Math.sin(t * 1.3 + pit.from);
  });
}
