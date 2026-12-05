// Grit: what falls and drifts when stone moves.
import { DEEP, HALF } from './measures.ts';
import { moteSheet } from './sheets.ts';
import type { Site } from './site.ts';
import { T } from './three.ts';

/** Sheds one grain at a place, with a speed. */
export type Puff = (x: number, y: number, z: number, vx: number, vy: number, vz: number) => void;

const GRAINS = 320;
const GRAVITY = 190;
const AWAY = -9999; // where a grain waits out of sight
const FALLING = -9000; // above this height a grain is in play

export function strewGrit(site: Site): Puff {
  const places = new Float32Array(GRAINS * 3).fill(AWAY);
  const speeds = new Float32Array(GRAINS * 3);
  const position = new T.BufferAttribute(places, 3);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', position);

  const dust = new T.PointsMaterial({
    map: moteSheet(),
    color: 0xc9b08a,
    size: 9,
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
  });
  const grit = new T.Points(geometry, dust);
  grit.frustumCulled = false;
  site.world.add(grit);

  site.live.push((_t, dt) => {
    for (let i = 0; i < GRAINS * 3; i += 3) {
      if (!(places[i + 1] > FALLING)) continue;

      speeds[i + 1] -= GRAVITY * dt;
      places[i] += speeds[i] * dt;
      places[i + 1] += speeds[i + 1] * dt;
      places[i + 2] += speeds[i + 2] * dt;
      if (places[i + 1] < -HALF - DEEP) places[i + 1] = AWAY;
    }
    position.needsUpdate = true;
  });

  // the grains are used in turn: the oldest gives way to the newest
  let next = 0;
  return (x, y, z, vx, vy, vz) => {
    const i = (next++ % GRAINS) * 3;
    places[i] = x;
    places[i + 1] = y;
    places[i + 2] = z;
    speeds[i] = vx;
    speeds[i + 1] = vy;
    speeds[i + 2] = vz;
  };
}
