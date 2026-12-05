// What a picture shows, as data. The UI draws each kind; a new picture is a new member of the union.

export type FigureName =
  | 'triangel'
  | 'rätvinklig'
  | 'kvadrat'
  | 'vriden'
  | 'rektangel'
  | 'stående'
  | 'parallellogram'
  | 'parallelltrapets'
  | 'femhörning'
  | 'sexhörning';

// The column of a written sum, counted out in signs: the terms and what was carried in.
export interface AddCount {
  place: number;
  groups: number[];
  carried: number;
}

// The column of a written difference: what there is, what to take, and whether the next place must lend.
export interface SubCount {
  place: number;
  have: number;
  take: number;
  lend: boolean;
}

export type StepCount = AddCount | SubCount;

// Built by the game from a step's `count`; `done` once the digit of the column is written.
export type CountPicture = { kind: 'count'; done?: boolean } & StepCount;

// Rows of dots. The first `split` rows are the part already known; `hollow` more rows are counted
// and taken away again.
export interface GridPicture {
  kind: 'grid';
  rows: number;
  cols: number;
  split?: number;
  hollow?: number;
}

// Ten strokes become one arch (up), or one arch breaks into ten strokes (down).
export interface SwapPicture {
  kind: 'swap';
  dir: 'up' | 'down';
  ones: number;
}

// A field of a · m, split into tens and ones.
export interface FieldPicture {
  kind: 'field';
  a: number;
  m: number;
}

// n equal piles, each with the quotient's tens and ones.
export interface PilesPicture {
  kind: 'piles';
  n: number;
  tens: number;
  ones: number;
}

// n piles of q, and r left over beside them.
export interface RestPicture {
  kind: 'rest';
  n: number;
  q: number;
  r: number;
}

export interface ScalePicture {
  kind: 'scale';
  left: string;
  right: string;
}

// A knotted rope of n steps from `from`. Numbers stand at the `shown` knots (the ends, unless said),
// and an arrow at knot `at`, which may fall between two.
export interface RopePicture {
  kind: 'rope';
  from: number;
  step: number;
  n: number;
  at?: number;
  shown?: number[];
}

// Leaps along a line: what stands at each stop, and how long each leap is.
export interface HopsPicture {
  kind: 'hops';
  marks: (number | string)[];
  hops: string[];
}

// The places of n. `at` marks one place, counted from the ones; `to` is n once its digits have moved.
export interface PlacesPicture {
  kind: 'places';
  n: number;
  at?: number;
  to?: number;
}

export interface SignsPicture {
  kind: 'signs';
  n: number;
}

export interface ClockPicture {
  kind: 'clock';
  h: number;
  m: number;
}

// A bar chart with an axis in steps. `level` is the line all bars reach when they are evened out.
export interface BarsPicture {
  kind: 'bars';
  step: number;
  vals: number[];
  names: string[];
  level?: number;
}

// A loaf cut in n equal parts, k of them coloured.
export interface BreadPicture {
  kind: 'bread';
  n: number;
  k: number;
}

// A stretch along a measuring rod of `cm` centimetres; both ends in millimetres.
export interface RulerPicture {
  kind: 'ruler';
  to: number;
  from?: number;
  cm?: number;
}

// The steps between units, the largest first; `from` and `to` are the steps the change goes between.
export interface StairsPicture {
  kind: 'stairs';
  units: string[];
  by: number[];
  from: number;
  to: number;
}

export interface ShapesPicture {
  kind: 'shapes';
  list: FigureName[];
}

// A field seen from above. `sides` is how many of its sides are named; `tiles` lays it with tiles to count.
export interface RectPicture {
  kind: 'rect';
  w: number;
  h: number;
  unit?: string;
  tiles?: boolean;
  sides?: 0 | 1 | 2;
}

export interface TriPicture {
  kind: 'tri';
  sides: [number, number, number];
  unit: string;
}

export type Picture =
  | CountPicture
  | GridPicture
  | SwapPicture
  | FieldPicture
  | PilesPicture
  | RestPicture
  | ScalePicture
  | RopePicture
  | HopsPicture
  | PlacesPicture
  | SignsPicture
  | ClockPicture
  | BarsPicture
  | BreadPicture
  | RulerPicture
  | StairsPicture
  | ShapesPicture
  | RectPicture
  | TriPicture;
