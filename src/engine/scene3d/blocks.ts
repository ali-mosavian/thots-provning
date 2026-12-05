// What only some blocks have: the gate has no pit and no numbers, an obstacle no ink.
import type { Block, Obstacle, Pit } from '../types.ts';

export const pitOf = (b: Block): Pit | null => (b.kind === 'gate' ? null : b.pit);

export const pitsOf = (doors: readonly Obstacle[]): Pit[] => doors.flatMap(d => d.pit ?? []);

export const numbersOf = (b: Block): number[] | null => (b.kind === 'gate' ? null : b.numbers);

export const inkOf = (b: Block): number => (b.kind === 'gate' ? b.ink : 0);

/** How brightly its signs shine now, by seal, gold or ink. */
export const shineOf = (b: Block): number => Math.max(b.seal, b.gold, inkOf(b));
