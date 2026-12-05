import type { Ctx, Obstacle, Pit, Spot } from '../../types.ts';
import type { Footprint } from '../plan.ts';

/** The opening a block leaves, top to bottom. */
export type Opening = [top: number, bottom: number];

/** How a block stands in the passage. What is left out is that of a slab of stone that lifts. */
export interface BlockDef<B> {
  gap?: (d: B) => Opening;
  /** where its mark is now */
  sealY?: (d: B) => number;
  /** the block itself, drawn in its slot */
  face?: (c: Ctx, d: B) => void;
}

/** One kind of obstacle: its footprint in the plan, and how the flat scene draws it. */
export interface ObstacleDef extends Footprint, BlockDef<Obstacle> {
  /** no block of its own stands in the passage */
  flat?: true;
  /** torchlight passes it shut or open */
  sheer?: true;
  /** its pit and what crosses it */
  chasm?: (c: Ctx, d: Obstacle, pit: Pit, t: number) => void;
  /** what the wall beside it carries */
  fixture?: (c: Ctx, d: Obstacle) => void;
  /** the light it gives, on the light map */
  light?: (c: Ctx, d: Obstacle, spot: Spot) => void;
  /** what shines by itself at it */
  glow?: (c: Ctx, d: Obstacle) => void;
}
