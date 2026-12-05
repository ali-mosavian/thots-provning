import type { Hall } from '../types.ts';

export const GOLD = '#d8a94a';

// The floor nobody has opened: bare laid stone. Every other hall is this one with its own colours and furnishing.
export const sealed: Hall = {
  stone: [182, 157, 116],
  mortar: '#5a4933',
  course: 50,
  brick: 120,
  rock: '#211c28',
  seam: '#2d2735',
  frieze: '#a48b63',
  edge: '#6b5539',
  ink: 'rgba(62,44,24,.62)',
  band: '#2f5ea8',
  trim: GOLD,
  plinth: [140, 118, 84],
  night: [19, 21, 40],
  glow: [255, 243, 214],
  sign: (c, i, x, y, k) => k.glyph(c, (k.hash(i, 9) * 8) | 0, x, y, 12),
  bay() {},
  light() {},
  glint() {},
};
