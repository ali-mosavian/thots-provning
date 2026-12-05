import type { Flight, Plan, Torch } from '../types.ts';
import { STEP } from './measures.ts';
import { rise } from './plan.ts';

const HAND = 34; // the height the torch is carried at, below the middle of the passage
const START = 110;

export const newTorch = (lit: number): Torch => ({ x: START, y: HAND, lit, vx: 0, px: START, lift: 0 });

// on the stairs the torch climbs with its bearer, with a small lift for every step taken
function tread(flight: Flight, x: number): number {
  const k = (x - flight.foot) / STEP.w;
  return k > 0 && k < STEP.n ? Math.abs(Math.sin(Math.PI * k)) * 7 : 0;
}

/** The torch follows its x, which the game moves: its speed, and its height over whatever floor it is above. */
export function carryTorch(torch: Torch, { ground, flight }: Plan, t: number, dt: number): void {
  torch.vx = (torch.x - torch.px) / Math.max(dt, 0.001);
  torch.px = torch.x;

  const sway = Math.sin(t * 1.7) * 5;
  torch.y = HAND + ground(torch.x) - rise(flight, torch.x) - tread(flight, torch.x) - torch.lift + sway;
}

/** How far the torch throws its light now: it flickers, and dims with every torch lost. */
export function reach(torch: Torch, torches: number, t: number): number {
  const flicker = 1 + 0.035 * Math.sin(t * 11) + 0.03 * Math.sin(t * 17.3 + 1) + 0.02 * Math.sin(t * 29.1);
  return 600 * flicker * torch.lit * (0.52 + 0.16 * torches);
}
