// Pictures of figures: the shapes by name, and fields with their sides.
import type { FigureName } from '../../math/types.ts';
import { ACC, ink, poly, repeat, tenths, txt } from './pen.ts';
import type { Corner, Drawer } from './types.ts';

// n corners evenly around the middle of the box, r from it
const ring = (n: number, r: number, turn = 0): Corner[] =>
  Array.from({ length: n }, (_, i) => {
    const a = turn + (i * 2 * Math.PI) / n;
    return [tenths(24 + r * Math.sin(a)), tenths(24 - r * Math.cos(a))];
  });

// The figures of the chamber of shapes, each in a box of 48.
// prettier-ignore
export const SHAPES: Record<FigureName, Corner[]> = {
  triangel: [[24, 6], [44, 42], [4, 42]],
  rätvinklig: [[8, 6], [8, 42], [44, 42]],
  kvadrat: [[7, 7], [41, 7], [41, 41], [7, 41]],
  vriden: ring(4, 22),
  rektangel: [[2, 12], [46, 12], [46, 36], [2, 36]],
  stående: [[13, 2], [35, 2], [35, 46], [13, 46]],
  parallellogram: [[13, 12], [46, 12], [35, 36], [2, 36]],
  parallelltrapets: [[15, 12], [33, 12], [45, 36], [3, 36]],
  femhörning: ring(5, 22),
  sexhörning: ring(6, 22, Math.PI / 6),
};

// figures in a row
export const shapes: Drawer<'shapes'> = ({ list }) =>
  ink(
    list.length * 56 + 4,
    64,
    list.map((name, i) => `<g transform="translate(${6 + i * 56} 8)">${poly(SHAPES[name])}</g>`).join(''),
  );

// a field seen from above: its sides named, or laid with tiles to count
export const rect: Drawer<'rect'> = ({ w, h, unit = '', tiles, sides = 2 }) => {
  const k = Math.min(150 / w, 62 / h);
  const W = tenths(w * k);
  const H = tenths(h * k);
  const x = tenths((190 - W) / 2 + 12);
  const y = tenths((96 - H) / 2 + 4);

  const field = `<rect x="${x}" y="${y}" width="${W}" height="${H}"${tiles ? ` fill="${ACC}" fill-opacity=".25"` : ''}/>`;
  const joints = tiles
    ? repeat(w - 1, i => `<path d="M${tenths(x + (i + 1) * k)} ${y}v${H}" stroke-width="1"/>`) +
      repeat(h - 1, i => `<path d="M${x} ${tenths(y + (i + 1) * k)}h${W}" stroke-width="1"/>`)
    : '';
  const width = sides ? txt(x + W / 2, y - 5, `${w} ${unit}`, 10) : '';
  const height = sides > 1 ? txt(x - 5, y + H / 2 + 4, `${h} ${unit}`, 10, 'currentColor', 'end') : '';

  return ink(200, 96, field + joints + width + height);
};

// a three-sided field with the length of every side
export const tri: Drawer<'tri'> = ({ sides: [a, b, c], unit }) =>
  ink(
    200,
    96,
    poly([
      [40, 80],
      [170, 80],
      [80, 16],
    ]) +
      txt(105, 93, `${a} ${unit}`, 10) +
      txt(134, 44, `${b} ${unit}`, 10, 'currentColor', 'start') +
      txt(52, 44, `${c} ${unit}`, 10, 'currentColor', 'end'),
  );
