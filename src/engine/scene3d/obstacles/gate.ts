import type { Gate } from '../../types.ts';
import { slab } from './slab.ts';
import type { Builder } from './types.ts';

// wider and taller than a door, in a thicker wall
export const gate: Builder<Gate> = { raise: slab(64, 280, 330, [50, 0, 330, 300]) };
