// The plan of a corridor: one obstacle for every name in `way`, then the gate and the flight of stairs. Both scenes
// build from it. Nothing here draws.
import type { Flight, Gate, Mood, Obstacle, ObstacleKind, Pit, Plan, Shaft, Stretch } from '../types.ts';
import { clamp } from '../clock.ts';
import { APART, LANDING, SHAFT, STEP } from './measures.ts';

/**
 * What the plan needs to know of a kind of obstacle. pit: the length of the chasm that begins behind its signs.
 * stones: how many rise out of the pit to be crossed on. lift: it rides in a shaft, and lifts named one after
 * another share one.
 */
export interface Footprint {
  pit?: number;
  stones?: number;
  lift?: true;
}

const FIRST = 1500; // where the first obstacle stands
const FAR = 1e5;

/** How far the passage has climbed above the corridor floor at x. */
export const rise = (flight: Flight, x: number): number =>
  clamp((x - flight.foot) / STEP.w, 0, STEP.n) * STEP.h;

export function planner(kinds: Readonly<Record<ObstacleKind, Footprint>>) {
  const known = (kind: string): kind is ObstacleKind => Object.hasOwn(kinds, kind);

  // `dark` leaves the wall torches dead.
  return function plan(way: readonly string[], { dark = false }: Pick<Mood, 'dark'> = {}): Plan {
    const fire = +!dark;
    const shafts: Shaft[] = [];
    let x = FIRST - APART;
    let depth = 0;
    let shaft: Shaft | null = null;

    const doors = way.map((kind, i): Obstacle => {
      if (!known(kind)) throw new Error(`Okänt hinder i banan: ${kind}`);
      const { pit: chasm, stones: count = 0, lift } = kinds[kind];

      if (!lift) shaft = null;
      if (!shaft) x += APART;
      if (lift && !shaft) {
        shaft = { from: x + 20 - SHAFT.w, to: x + 20, top: depth, lifts: [] };
        shafts.push(shaft);
      }

      const pit: Pit | null = chasm ? { from: x - 20, to: x - 20 + chasm } : null;
      const stones =
        pit && chasm
          ? Array.from({ length: count }, (_, j) => pit.from + (chasm * (j + 1)) / (count + 1))
          : [];
      const d: Obstacle = {
        kind,
        x,
        w: 84,
        o: 0,
        seal: 0,
        gold: 0,
        fire,
        numbers: null,
        pour: 0,
        ride: 0,
        n: (i % 5) + 1,
        pit,
        at: pit ? pit.from : x,
        depth,
        stones,
      };

      if (shaft) {
        shaft.lifts.push(d);
        depth += SHAFT.drop;
      }
      return d;
    });

    const gateX = (doors.at(-1)?.x ?? 600) + APART;
    const gate: Gate = {
      kind: 'gate',
      x: gateX,
      w: 130,
      o: 0,
      seal: 0,
      gold: 0,
      ink: 0,
      fire,
      depth,
      at: gateX,
    };

    const foot = gate.x + 130;
    const head = foot + STEP.n * STEP.w;
    const up = STEP.n * STEP.h;

    // where the lift of a shaft is now, and the level stretches of passage between the shafts
    const sunk = (s: Shaft) => s.top + s.lifts.reduce((a, d) => a + d.o, 0) * SHAFT.drop;
    const bottom = (s: Shaft) => s.top + s.lifts.length * SHAFT.drop;

    function ground(at: number): number {
      let g = 0;
      for (const s of shafts) {
        if (at < s.from) break;
        g = at < s.to ? sunk(s) : bottom(s);
      }
      return g;
    }

    const stretches = [-FAR, ...shafts.map(s => s.to)].map((from, i): Stretch => ({
      from,
      to: shafts[i]?.from ?? FAR,
      depth: i ? bottom(shafts[i - 1]) : 0,
    }));

    const door = { x: head + LANDING - 150, y: -10 - up };
    return { doors, gate, shafts, stretches, ground, sunk, flight: { foot, head, up, steps: STEP.n, door } };
  };
}
