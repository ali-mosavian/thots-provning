// The passage itself: both walls, the ceiling and the rock above, the wall behind the start, and the floor.
import type { Pit, Plan } from '../types.ts';
import { pitsOf } from './blocks.ts';
import { DEPTH, HALF, MIDDLE, ROOF, START, TALL } from './measures.ts';
import type { Site } from './site.ts';
import { T } from './three.ts';

const OUTSIDE = 1000; // how far the floor runs on outside the right-hand wall

// The right-hand wall shows only from inside, and the floor runs on beyond it, so the player can step back
// through it to see the whole of Thot's wall.
export function raiseShell(site: Site, { doors, flight }: Plan): void {
  const { world, mat, flat, box, shade } = site;
  const len = flight.foot - START;
  const mid = (START + flight.foot) / 2;

  world.add(new T.HemisphereLight(0x2c3358, 0x0b0806, 0.06));

  for (const [z, turn] of [
    [-DEPTH, 0],
    [DEPTH, Math.PI],
  ]) {
    const s = Math.sign(z);
    flat(len, TALL, mat.walls, mid, MIDDLE, z).rotation.y = turn;
    shade(len, mid, -HALF + 30, z - s, 0, turn, 0);
    shade(len, mid, ROOF - 30, z - s, 0, turn, Math.PI);
  }
  flat(len, 2 * DEPTH + 40, mat.roof, mid, ROOF, 20).rotation.x = Math.PI / 2;
  box(len, 900, 2 * DEPTH + 40, mat.bedrock, mid, ROOF + 450.5, 20);
  flat(2 * DEPTH, TALL, mat.pale, START, MIDDLE, 0).rotation.y = Math.PI / 2;

  // the floor is laid between the pits, and runs on unbroken outside the right-hand wall
  const end: Pit = { from: flight.foot, to: flight.foot };
  let from = START;
  for (const gap of [...pitsOf(doors), end]) {
    const w = gap.from - from;
    const cx = (from + gap.from) / 2;
    const span = flat(w, 2 * DEPTH, mat.paving, cx, -HALF, 0);
    span.rotation.x = -Math.PI / 2;
    span.castShadow = true; // or the torch would light a pit through the floor

    shade(w, cx, -HALF + 1, -DEPTH + 30, -Math.PI / 2, 0, Math.PI);
    shade(w, cx, -HALF + 1, DEPTH - 30, -Math.PI / 2, 0, 0);
    from = gap.to;
  }
  flat(len, OUTSIDE, mat.paving, mid, -HALF, DEPTH + OUTSIDE / 2).rotation.x = -Math.PI / 2;
}
