// The picture Thot shows beside a method, or that stands in a sheet. Each drawer turns a small description
// into an SVG. A new picture is a new drawer and one line here.
import type { Picture } from '../math/types.ts';
import { rect, shapes, tri } from './pictures/geometry.ts';
import { bars, clock, ruler, stairs } from './pictures/measure.ts';
import { bread, hops, places, rope } from './pictures/number.ts';
import { field, grid, piles, rest, scale, swap } from './pictures/operations.ts';
import { count, signs } from './pictures/signs.ts';
import type { Drawers, PictureKind, PictureOf } from './pictures/types.ts';

export { SHAPES } from './pictures/geometry.ts';

const DRAWERS: Drawers = {
  count,
  grid,
  swap,
  field,
  piles,
  rest,
  scale,
  rope,
  hops,
  places,
  signs,
  clock,
  bars,
  bread,
  ruler,
  stairs,
  shapes,
  rect,
  tri,
};

const draw = <K extends PictureKind>(kind: K, p: PictureOf<K>): string => DRAWERS[kind](p);

export const picture = (p?: Picture | null): string => (p ? draw(p.kind, p) : '');
