// The obstacles this scene can build. A new kind is a module of its own and a name in BUILT.
// Any other kind stands as a door here, so that every chamber stays playable in depth.
import type { Block, Obstacle, ObstacleKind } from '../../types.ts';
import type { Abyss } from '../pits.ts';
import { bars } from './bars.ts';
import { bridge } from './bridge.ts';
import { door } from './door.ts';
import { gate } from './gate.ts';
import { stones } from './stones.ts';
import type { Builder, Placed, Works } from './types.ts';

const BUILT: Partial<Record<ObstacleKind, Builder>> = { door, bars, bridge, stones };

/** The kind a name in a way is built as. */
export const standsAs = (kind: string): string => (Object.hasOwn(BUILT, kind) ? kind : 'door');

const builderOf = (d: Obstacle): Builder => BUILT[d.kind] ?? door;

export function abyssOf(d: Obstacle): Abyss {
  const { abyss } = builderOf(d);
  if (!abyss) throw new Error(`Hindret ${d.kind} har ingen grop i djup.`);
  return abyss;
}

/** Builds every block where the plan has it. The gate is a block too, though no way names it. */
export const raiseObstacles = (works: Works, blocks: readonly Block[]): Placed[] =>
  blocks.map(d => {
    const stance = d.kind === 'gate' ? gate.raise(works, d) : builderOf(d).raise(works, d);
    return Object.assign(d, stance);
  });
