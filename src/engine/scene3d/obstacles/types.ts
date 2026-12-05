import type { Block, Obstacle } from '../../types.ts';
import type { Puff } from '../grit.ts';
import type { Abyss } from '../pits.ts';
import type { Site } from '../site.ts';

/** Where a block's face of signs stands, and how far opening slides it: up, or down if negative. */
export interface Stance {
  face: number;
  slide?: number;
}

/** A block once it stands in the hall. The game and the tests read `face` off it. */
export type Placed = Block & Stance;

/** The part of the face sheet a block shows, in sheet units. */
export type Piece = readonly [left: number, top: number, right: number, bottom: number];

/** What an obstacle is built with: the site, and the grit its moving stone sheds. */
export interface Works extends Site {
  puff: Puff;
}

/** One kind of block as the scene in depth builds it. */
export interface Builder<B extends Block = Obstacle> {
  /** what lies under its pit; every kind with a pit has one */
  abyss?: Abyss;
  /** Builds it, adds what must follow its state to `works.live`, and says where it stands. */
  raise(works: Works, d: B): Stance;
}
