// The way up: steps under a stepped ceiling, the landing, and the doorway to the next floor.
import type { Flight } from '../types.ts';
import { LANDING, STEP } from '../scene/measures.ts';
import { GOLD } from './colours.ts';
import { DEPTH, HALF, ROOF, TALL } from './measures.ts';
import { SUN_SIZE, sunSheet } from './sheets.ts';
import { across, mark, type Site } from './site.ts';
import { T } from './three.ts';

const ROCK = 500; // how much rock is built over the flight
const DAYLIGHT = 0xfff1d0;

export function raiseStairs(site: Site, { foot, head, up, door }: Flight): void {
  const { world, play, mat, box, flat, lamp, hot } = site;
  const run = LANDING + 200;
  const top = -HALF + up;

  for (let k = 0; k < STEP.n; k++) {
    const x = foot + (k + 0.5) * STEP.w;
    const h = (k + 1) * STEP.h;
    box(STEP.w, h, 2 * DEPTH, mat.treads, x, -HALF + h / 2, 0, true);
    // the rock over the flight, so the ceiling is not a row of loose beams
    box(STEP.w, ROCK, 2 * DEPTH, mat.roof, x, ROOF + h + ROCK / 2, 0);
  }
  box(run, up, 2 * DEPTH, mat.treads, head + run / 2, -HALF + up / 2, 0);
  box(run, ROCK, 2 * DEPTH, mat.roof, head + run / 2, ROOF + up + ROCK / 2, 0);

  for (const z of [-DEPTH, DEPTH]) {
    const wall = flat(
      head + run - foot,
      up + TALL,
      mat.pale,
      (foot + head + run) / 2,
      -HALF + (up + TALL) / 2,
      z,
    );
    wall.rotation.y = z > 0 ? Math.PI : 0;
  }

  // the landing ends in a wall with the doorway to the next floor, straight ahead of the climber
  const end = door.x + 120;
  across(flat(2 * DEPTH, TALL, mat.pale, end, top + TALL / 2, 0));
  const light = across(flat(112, 224, new T.MeshBasicMaterial({ color: DAYLIGHT }), end - 3, top + 112, 0));
  for (const side of [-1, 1]) box(26, 246, 22, mat.frame, end - 13, top + 123, side * 67);
  box(30, 26, 188, mat.frame, end - 15, top + 259, 0);

  const sun = across(mark(sunSheet(), new T.Color(GOLD).multiplyScalar(hot(1.8)), SUN_SIZE));
  sun.position.set(end - 31, top + 259, 0);
  world.add(sun);

  const summit = lamp(0xfff0cc, 1500, end - 150, top + 130, 0);
  site.live.push(() => {
    const { fx } = play;
    light.material.color.setScalar((0.22 + 0.78 * fx.summit) * hot(2.4)).multiply(new T.Color(DAYLIGHT));
    sun.material.opacity = fx.summit;
    summit.intensity = 2.6 * fx.summit;
  });
}
