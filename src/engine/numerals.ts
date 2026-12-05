// Egyptian numerals as carved lines. A stroke is 1, a heel bone 10, a coil of rope 100, a lotus 1000;
// a number is that many of each. Five or more of a sign stand in two rows, as the scribes wrote them.

/** The path commands a sign is drawn with: a canvas has them, and so does the SVG pen of `signPath`. */
export type SignPen = Pick<CanvasRenderingContext2D, 'moveTo' | 'lineTo' | 'quadraticCurveTo' | 'arc'>;

/** What `numerals` strokes on. */
export type NumeralCanvas = SignPen & Pick<CanvasRenderingContext2D, 'lineWidth' | 'beginPath' | 'stroke'>;

interface Sign {
  /** in sign heights */
  width: number;
  /** its path centred on (x, y) at height s */
  path(c: SignPen, x: number, y: number, s: number): void;
}

// One sign per place, ones first.
const SIGNS: Sign[] = [
  {
    width: 0.34,
    path(c, x, y, s) {
      c.moveTo(x, y - s / 2);
      c.lineTo(x, y + s / 2);
    },
  },
  {
    width: 0.8,
    path(c, x, y, s) {
      c.moveTo(x - 0.28 * s, y + s / 2);
      c.lineTo(x - 0.28 * s, y - 0.1 * s);
      c.arc(x, y - 0.1 * s, 0.28 * s, Math.PI, 0);
      c.lineTo(x + 0.28 * s, y + s / 2);
    },
  },
  {
    width: 1.05,
    path(c, x, y, s) {
      const cx = x - 0.06 * s;
      const cy = y - 0.1 * s;
      for (let a = 0; a <= 2.5 * Math.PI + 0.01; a += Math.PI / 12) {
        const r = (0.05 + (0.124 * a) / Math.PI) * s;
        c.lineTo(cx + r * Math.cos(a - Math.PI / 2), cy + r * Math.sin(a - Math.PI / 2));
      }
      c.quadraticCurveTo(cx + 0.37 * s, y + 0.32 * s, x + 0.46 * s, y + s / 2);
    },
  },
  {
    width: 0.8,
    path(c, x, y, s) {
      c.moveTo(x - 0.3 * s, y + 0.22 * s);
      c.quadraticCurveTo(x - 0.3 * s, y + s / 2, x, y + s / 2);
      c.lineTo(x, y - s / 2);
      for (const k of [-1, 1]) {
        c.moveTo(x, y - 0.12 * s);
        c.quadraticCurveTo(x + k * 0.08 * s, y - 0.4 * s, x + k * 0.28 * s, y - 0.46 * s);
      }
    },
  },
];

const GAP = 0.45; // between places, in sign heights
const ROW = 2.35; // from one number down to the next, in sign heights
const SPLIT = 0.56; // from the middle of a number to each of its two rows

// A sign as an SVG path, and how wide it is in sign heights.
export function signPath(place: number, x: number, y: number, s: number): string {
  const d: string[] = [];
  const n = (v: number) => +v.toFixed(1);

  const pen: SignPen = {
    moveTo: (a, b) => d.push(`M${n(a)} ${n(b)}`),
    lineTo: (a, b) => d.push(`${d.length ? 'L' : 'M'}${n(a)} ${n(b)}`),
    quadraticCurveTo: (a, b, c, e) => d.push(`Q${n(a)} ${n(b)} ${n(c)} ${n(e)}`),
    // the signs only use half circles, drawn clockwise
    arc: (cx, cy, r, _a0, a1) =>
      d.push(`A${n(r)} ${n(r)} 0 0 1 ${n(cx + r * Math.cos(a1))} ${n(cy + r * Math.sin(a1))}`),
  };
  SIGNS[place].path(pen, x, y, s);
  return d.join('');
}

export const signWidth = (place: number): number | undefined => SIGNS[place]?.width;

// how many of each sign a number takes, ones first
export const tally = (n: number): number[] => SIGNS.map((_, p) => Math.floor(n / 10 ** p) % 10);

const across = (k: number) => (k > 4 ? Math.ceil(k / 2) : k);
const writable = (n: number) => Number.isInteger(n) && n >= 1 && n < 10 ** SIGNS.length;

// Draws the numbers under each other, centred on the origin within w by h, ones under ones.
// Returns false, having drawn nothing, for a number this script cannot write.
export function numerals(c: NumeralCanvas, numbers: readonly number[], w: number, h: number): boolean {
  if (!numbers.length || !numbers.every(writable)) return false;

  const rows = numbers.map(tally);
  const wide = SIGNS.map((sign, p) => Math.max(...rows.map(r => across(r[p]))) * sign.width);
  const total = wide.reduce((a, b) => a + b) + GAP * (wide.filter(Boolean).length - 1);
  const s = Math.min(w / total, h / (ROW * rows.length - 0.25));
  c.lineWidth = Math.min(3, Math.max(1.6, s * 0.13));

  let right = (total * s) / 2;
  wide.forEach((columnWidth, p) => {
    if (!columnWidth) return;
    const sign = SIGNS[p];
    const cx = right - (columnWidth * s) / 2;

    rows.forEach((r, i) => {
      const y = (i - (rows.length - 1) / 2) * ROW * s;
      const top = across(r[p]);
      const twoRows = [
        [top, y - SPLIT * s],
        [r[p] - top, y + SPLIT * s],
      ];
      const lines = r[p] > 4 ? twoRows : [[top, y]];

      for (const [count, lineY] of lines) {
        for (let j = 0; j < count; j++) {
          c.beginPath();
          sign.path(c, cx + (j - (count - 1) / 2) * sign.width * s, lineY, s);
          c.stroke();
        }
      }
    });
    right -= (columnWidth + GAP) * s;
  });
  return true;
}
