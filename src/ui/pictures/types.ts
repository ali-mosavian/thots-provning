import type { Picture } from '../../math/types.ts';

export type PictureKind = Picture['kind'];
export type PictureOf<K extends PictureKind> = Extract<Picture, { kind: K }>;

// Turns the description of one kind of picture into SVG markup.
export type Drawer<K extends PictureKind> = (p: PictureOf<K>) => string;

// One drawer for every kind: a kind without one does not compile.
export type Drawers = { [K in PictureKind]: Drawer<K> };

export type Corner = [x: number, y: number];
