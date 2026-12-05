// What the drawers share: the two kinds of sheet a picture is
// drawn on, and the marks most of them are made of.
import type { Corner } from './types.ts';

export const GOLD = '#ffe2a0';
export const TURQ = '#5fe0cf';
// Pictures that also stand on the tablet are drawn in the colour of whatever they stand on, with one accent.
export const ACC = 'var(--acc,#5fe0cf)';

export const tenths = (v: number): number => +v.toFixed(1);

// n marks in a row, the i:th drawn by `mark`
export const repeat = (n: number, mark: (i: number) => string): string =>
  Array.from({ length: n }, (_, i) => mark(i)).join('');

const sheet = (w: number, h: number, stroke: string, body: string) =>
  `<svg viewBox="0 0 ${w} ${h}" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" font-family="Manrope,sans-serif" font-weight="800">${body}</svg>`;

// in gold, beside a method
export const gilt = (w: number, body: string): string => sheet(w, 64, GOLD, body);

export const ink = (w: number, h: number, body: string): string =>
  sheet(Math.round(w), h, 'currentColor', body);

// ---- marks in gold ----

export const strokes = (x: number, y: number, n: number, color = GOLD): string =>
  repeat(n, i => `<path d="M${x + i * 7} ${y}v18" stroke="${color}"/>`);

export const arch = (x: number, y: number, color = GOLD): string =>
  `<path d="M${x} ${y + 18}v-10a7 7 0 0 1 14 0v10" stroke="${color}"/>`;

export const arrow = (x: number): string =>
  `<path d="M${x} 32h22m-7 -6l7 6l-7 6" stroke="${GOLD}" opacity=".7"/>`;

export const label = (x: number, y: number, s: string | number, size = 15): string =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${GOLD}" stroke="none">${s}</text>`;

export const dots = (x: number, y: number, n: number, color = GOLD): string =>
  repeat(n, i => `<circle cx="${x + i * 11}" cy="${y}" r="4" fill="${color}" stroke="none"/>`);

// ---- marks in ink ----

export const txt = (
  x: number,
  y: number,
  s: string | number,
  size = 11,
  fill = 'currentColor',
  anchor = 'middle',
): string =>
  `<text x="${tenths(x)}" y="${tenths(y)}" text-anchor="${anchor}" font-size="${size}" fill="${fill}" stroke="none">${s}</text>`;

// a space that never breaks the line: between the thousands of a number, and between a sign and its number
export const NBSP = '\u00a0';

export const group = (n: number): string => String(n).replace(/\B(?=(\d{3})+$)/g, NBSP);

export const poly = (corners: readonly Corner[]): string =>
  `<path d="M${corners.map(p => p.join(' ')).join('L')}Z"/>`;
