// What more than one kind of obstacle does.
import { linear } from '../../engine/clock.ts';
import type { Ease, Obstacle, Pit } from '../../engine/types.ts';
import type { ObstacleMove, Stage } from './types.ts';

export const fall: Ease = u => u * u;
const out: Ease = u => 1 - (1 - u) * (1 - u);

const HOP_MS = 440;
const HOP_HEIGHT = 46;

// A slab of stone that rises out of the way in `ms`.
export const rise =
  (ms: number): ObstacleMove =>
  async ({ scene, clock, audio }, d) => {
    audio.sfx.rumble(ms / 1000);
    scene.quake(1);
    await clock.tween(d, 'o', 1, ms);
  };

// One leap to x: up and down again while the ground passes under.
export async function hop({ scene, clock, audio }: Stage, x: number): Promise<void> {
  const torch = scene.torch;

  clock
    .tween(torch, 'lift', HOP_HEIGHT, HOP_MS / 2, out)
    .then(() => clock.tween(torch, 'lift', 0, HOP_MS / 2, fall));
  await scene.walkTo(x, HOP_MS, linear);

  audio.sfx.foot(4);
  scene.quake(0.2);
  await clock.wait(150);
}

// The plan lays a pit under every kind that is crossed, not walked through.
export function pitOf(d: Obstacle): Pit {
  if (!d.pit) throw new Error(`Hindret ${d.kind} har ingen avgrund`);
  return d.pit;
}
