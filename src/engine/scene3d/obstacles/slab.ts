import type { Block } from '../../types.ts';
import { HALF } from '../measures.ts';
import { T } from '../three.ts';
import { group, partition, signs, slides, solid } from './parts.ts';
import type { Piece, Stance, Works } from './types.ts';

const THICK = 30;

/**
 * A slab in a doorway `ow` wide and `oh` high through a wall `thick`, drawn up into the wall above it.
 * The signs are centred at the height of the eyes' zero.
 */
export const slab =
  (thick: number, ow: number, oh: number, piece: Piece) =>
  (works: Works, d: Block): Stance => {
    const grp = group(works, d.x, -HALF + oh / 2);
    const [left, top, right, bottom] = piece;

    solid(grp, new T.BoxGeometry(THICK, oh, ow), works.mat.slabs, 0, 0, 0);
    signs(works, grp, d, right - left, bottom - top, -THICK / 2, HALF - oh / 2, piece);
    partition(works, d.x, thick, ow, oh);
    slides(works, grp, d, oh + 4);

    return { face: d.x - THICK / 2, slide: oh + 4 };
  };
