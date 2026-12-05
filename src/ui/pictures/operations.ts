// The pictures Thot shows beside the four operations and the equation:
// one bar of ten is an arch, one unit is a stroke.
import { arch, arrow, dots, gilt, GOLD, label, repeat, strokes, tenths, TURQ } from './pen.ts';
import type { Drawer } from './types.ts';

// rows of dots: the first `split` rows are the part already known, and
// `hollow` more rows are counted and taken away again
export const grid: Drawer<'grid'> = ({ rows, cols, split = 0, hollow = 0 }) => {
  const all = rows + hollow;
  const pitch = Math.min(11, 60 / all);
  const r = pitch * 0.36;

  const dot = (i: number, j: number) => {
    const at = `cx="${tenths(3 + pitch / 2 + j * pitch)}" cy="${tenths(32 + (i - (all - 1) / 2) * pitch)}" r="${tenths(r)}"`;
    if (i >= rows) return `<circle ${at} stroke="${GOLD}" stroke-width="1" opacity=".5"/>`;
    return `<circle ${at} fill="${i < (split || rows) ? GOLD : TURQ}" stroke="none"/>`;
  };

  return gilt(
    Math.round(cols * pitch + 6),
    repeat(all, i => repeat(cols, j => dot(i, j))),
  );
};

// ten strokes become one arch (up), or one arch breaks into ten strokes (down)
export const swap: Drawer<'swap'> = ({ dir, ones }) => {
  if (dir == 'down') {
    return gilt(
      ones * 7 + 142,
      arch(4, 23, TURQ) + arrow(26) + strokes(60, 23, 10, TURQ) + strokes(136, 23, ones),
    );
  }

  const rest = ones - 10;
  const x = 82 + rest * 7;
  return gilt(x + 52, strokes(4, 23, 10, TURQ) + strokes(80, 23, rest) + arrow(x) + arch(x + 32, 23, TURQ));
};

// a field split into tens and ones, each multiplied on its own
export const field: Drawer<'field'> = ({ a, m }) => {
  const tens = a - (a % 10);
  const ones = a % 10;
  const w = 150;

  return gilt(
    260,
    `<rect x="24" y="18" width="${w}" height="40"/>` +
      `<rect x="${24 + w}" y="18" width="46" height="40" stroke="${TURQ}"/>` +
      label(24 + w / 2, 13, tens, 12) +
      label(47 + w, 13, ones, 12) +
      label(11, 43, m, 12) +
      label(24 + w / 2, 44, tens * m) +
      label(47 + w, 44, ones * m),
  );
};

// n equal piles, each with the quotient's tens and ones
export const piles: Drawer<'piles'> = ({ n, tens, ones }) => {
  const w = tens * 18 + ones * 7 + 14;

  const pile = (i: number) => {
    const x = i * (w + 10) + 2;
    return (
      `<rect x="${x}" y="14" width="${w}" height="36" rx="10" opacity=".55"/>` +
      repeat(tens, t => arch(x + 8 + t * 18, 23, TURQ)) +
      strokes(x + 10 + tens * 18, 23, ones)
    );
  };

  return gilt(n * (w + 10), repeat(n, pile));
};

// n piles of q, and what is left over beside them
export const rest: Drawer<'rest'> = ({ n, q, r }) => {
  const w = q * 11 + 9;

  const pile = (i: number) =>
    `<rect x="${i * (w + 8) + 2}" y="20" width="${w}" height="24" rx="12" opacity=".55"/>` +
    dots(i * (w + 8) + 12, 32, q);

  return gilt(n * (w + 8) + r * 11 + 12, repeat(n, pile) + dots(n * (w + 8) + 10, 32, r, TURQ));
};

// the balance: the equals sign means the same weight on both sides
export const scale: Drawer<'scale'> = ({ left, right }) =>
  gilt(
    300,
    `<path d="M70 14H230M150 14V54M132 54H168M70 14l-18 22M70 14l18 22M230 14l-18 22M230 14l18 22M46 36a24 8 0 0 0 48 0zM206 36a24 8 0 0 0 48 0z"/>` +
      label(70, 62, left, 14) +
      label(230, 62, right, 14),
  );
