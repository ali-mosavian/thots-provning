// A corridor as the flat scene holds it: the plan, its look, and what moves in it. `build` makes a new one.
import type {
  Bay,
  Block,
  Ctx,
  Hall,
  HallKit,
  Mood,
  Obstacle,
  Plan,
  Point,
  SceneFx,
  Stretch,
  Torch,
} from '../types.ts';
import { HALLS } from '../halls.ts';
import type { Lens } from './camera.ts';
import { BAY, FLOOR, WALLX } from './measures.ts';
import { isFlat } from './obstacles/index.ts';
import { newParticles, type Particles } from './particles.ts';
import { newTorch } from './torch.ts';

/** Thot's light from the beak tip to the cell being written. a: how bright. el: the cell. x, y: where it is in the world. */
export interface Beam {
  a: number;
  el: Element | null;
  x: number;
  y: number;
}

export interface Corridor extends Plan, Particles {
  dark: boolean;
  hall: Hall;
  above: Hall;
  bays: Bay[];
  torch: Torch;
  fx: SceneFx;
  beam: Beam;
}

/** What a pass draws with besides the corridor: the time, how the world lies on the screen, how many torches are left. */
export interface Frame extends Lens {
  t: number;
  torches: number;
  dpr: number;
  kit: HallKit;
}

/** A wall torch of a dark chamber: where it hangs, and the block it burns for. */
export interface Holder {
  x: number;
  y: number;
  block: Block;
}

const TABLET = { dx: -270, y: -42 }; // an obstacle's numbers, from where its signs stand
const FIRST_HOLDER = 170;
const HOLDER_DX = -385;

const hallNamed = (name: Mood['hall']): Hall | undefined => (name === undefined ? undefined : HALLS[name]);

export function buildCorridor(laid: Plan, mood: Mood, lit: number, awake: boolean): Corridor {
  const hall = hallNamed(mood.hall) ?? HALLS.sealed;
  return {
    ...laid,
    dark: !!mood.dark,
    hall,
    above: hallNamed(mood.above) ?? hall,
    bays: layBays(laid),
    torch: newTorch(lit),
    fx: {
      scribe: awake ? 0.2 : 0,
      wall: 0,
      beyond: 0,
      trace: +awake,
      eye: +awake,
      summit: 0,
      veil: 0,
      dusk: 0,
    },
    beam: { a: 0, el: null, x: 0, y: 0 },
    ...newParticles(laid),
  };
}

// The free stretches of wall between Thot's carving, the obstacles with their tablets, the shafts and the stairs, in bays.
function layBays({ doors, shafts, gate }: Plan): Bay[] {
  const taken = [
    [WALLX - 220, WALLX + 220],
    ...doors.map(d => [d.at - 410, (d.pit?.to ?? d.x) + 75]),
    ...shafts.map(s => [s.from - 30, s.to + 30]),
    [gate.x - 410, 1e6],
  ].sort((a, b) => a[0] - b[0]);

  const bays: Bay[] = [];
  let x = -700;
  for (const [from, to] of taken) {
    const free = from - x;
    const n = Math.floor(free / BAY);
    for (let j = 0; j < n; j++) bays.push({ x: x + (free * (j + 0.5)) / n, w: free / n, i: bays.length });
    x = Math.max(x, to);
  }
  return bays;
}

export const blocks = ({ doors, gate }: Plan): Block[] => [...doors, gate];

export const overPit = (b: Block): boolean => b.kind !== 'gate' && !!b.pit;

// The blocks seen from the side: at the stones the signs are on a thin slab at the brink, and a bridge is drawn with its pit.
export const upright = (plan: Plan): Block[] =>
  blocks(plan)
    .filter(b => !isFlat(b))
    .map(b => (overPit(b) ? { ...b, x: b.at + 13, w: 26 } : b));

/** The obstacles whose signs are known. */
export const said = ({ doors }: Plan): (Obstacle & { numbers: number[] })[] =>
  doors.filter((d): d is Obstacle & { numbers: number[] } => !!d.numbers);

/** Where an obstacle's numbers are carved in the wall. */
export const tabletOf = (d: Obstacle): Point => [d.at + TABLET.dx, TABLET.y + d.depth];

/** Where a dark chamber's wall torches hang: one by the way in, and one before every block. */
export function holders(corridor: Corridor): Holder[] {
  if (!corridor.dark) return [];
  const all = blocks(corridor);
  return [
    { x: FIRST_HOLDER, y: 0, block: all[0] },
    ...all.map(b => ({ x: b.at + HOLDER_DX, y: b.depth, block: b })),
  ];
}

/** The doorway to the next floor, where its light comes from. */
export const doorway = ({ gate, flight }: Plan): Point => [
  flight.door.x,
  gate.depth + FLOOR - flight.up - 120,
];

// Each level stretch of passage is drawn in its own frame, as far down as it lies; fn gets the part of x0..x1 that is in it.
export function level(
  c: Ctx,
  stretches: readonly Stretch[],
  x0: number,
  x1: number,
  fn: (from: number, to: number, depth: number) => void,
): void {
  for (const p of stretches) {
    const from = Math.max(x0, p.from);
    const to = Math.min(x1, p.to);
    if (from >= to) continue;

    c.save();
    c.beginPath();
    c.rect(from, -1e5, to - from, 2e5);
    c.clip();
    c.translate(0, p.depth);
    fn(from, to, p.depth);
    c.restore();
  }
}

export const baysIn = (bays: readonly Bay[], from: number, to: number): Bay[] =>
  bays.filter(bay => bay.x + bay.w / 2 > from && bay.x - bay.w / 2 < to);

/** Runs fn for every bay in view, in the frame of its stretch of passage. */
export function inBays(
  c: Ctx,
  { stretches, bays }: Corridor,
  { x0, x1 }: Frame,
  fn: (bay: Bay) => void,
): void {
  level(c, stretches, x0, x1, (from, to) => baysIn(bays, from, to).forEach(fn));
}
