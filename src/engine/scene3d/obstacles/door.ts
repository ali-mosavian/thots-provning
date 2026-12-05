import { slab } from './slab.ts';
import type { Builder } from './types.ts';

export const door: Builder = { raise: slab(50, 220, 290, [80, 5, 300, 295]) };
