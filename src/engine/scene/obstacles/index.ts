// Every kind of obstacle. A new kind is a module of its own and a name in OBSTACLES.
import type { Block, Ctx } from '../../types.ts';
import { FLOOR } from '../measures.ts';
import { balance } from './balance.ts';
import { bars } from './bars.ts';
import { bridge } from './bridge.ts';
import { door } from './door.ts';
import { ferry } from './ferry.ts';
import { gate } from './gate.ts';
import { grain } from './grain.ts';
import { lift } from './lift.ts';
import { scroll } from './scroll.ts';
import { slab } from './stone.ts';
import { stones } from './stones.ts';
import { sun } from './sun.ts';
import type { BlockDef, ObstacleDef, Opening } from './types.ts';

export const OBSTACLES = {
  door,
  bars,
  scroll,
  sun,
  grain,
  bridge,
  balance,
  ferry,
  stones,
  lift,
} satisfies Record<string, ObstacleDef>;

// The gate is a block too, though no way names it: each question is put to the definition the block answers to.
function ask<T>(b: Block, question: <B extends Block>(def: BlockDef<B>, b: B) => T): T {
  return b.kind === 'gate' ? question(gate, b) : question(OBSTACLES[b.kind], b);
}

/** The opening a block leaves now. A slab lifts off the floor. */
export const gapOf = (b: Block): Opening => ask(b, (def, d) => def.gap?.(d) ?? [FLOOR - d.o * 300, FLOOR]);

/** Where a block's mark is now. On a slab it rides up with it. */
export const sealOf = (b: Block): number => ask(b, (def, d) => def.sealY?.(d) ?? -4 - d.o * 300);

export const drawFace = (c: Ctx, b: Block): void => ask(b, (def, d) => (def.face ?? slab)(c, d));

/** No block of its own stands in the passage. */
export const isFlat = (b: Block): boolean => b.kind !== 'gate' && !!OBSTACLES[b.kind].flat;

/** Torchlight passes it shut or open. */
export const isSheer = (b: Block): boolean => b.kind !== 'gate' && !!OBSTACLES[b.kind].sheer;
