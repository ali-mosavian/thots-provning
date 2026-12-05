// What is cut into the stone: the signs, Thot and his eye, the seals and the winged sun. Each only lays and strokes a
// path; the caller sets the colour and width. They are shared with the three-dimensional scene.
import type { Ctx, Point } from '../types.ts';
import { clamp } from '../clock.ts';
import { EYE, WALLX } from './measures.ts';

// a sign is drawn in units of its own size around its middle: move, line, curve and ring
interface Pen {
  m(a: number, b: number): void;
  l(a: number, b: number): void;
  q(a: number, b: number, d: number, e: number): void;
  o(a: number, b: number, r: number): void;
}

const GLYPHS: ((pen: Pen) => void)[] = [
  ({ m, q, o }) => {
    m(-1, 0);
    q(0, -0.95, 1, 0);
    q(0, 0.95, -1, 0);
    o(0, 0, 0.27);
    m(0.15, 0.55);
    q(0.5, 1.05, 0.95, 0.8);
  },
  ({ m, l, o }) => {
    o(0, -0.5, 0.36);
    m(0, -0.14);
    l(0, 1);
    m(-0.6, 0.2);
    l(0.6, 0.2);
  },
  ({ m, l }) => {
    m(-1, -0.3);
    l(-0.5, 0.1);
    l(0, -0.3);
    l(0.5, 0.1);
    l(1, -0.3);
    m(-1, 0.35);
    l(-0.5, 0.75);
    l(0, 0.35);
    l(0.5, 0.75);
    l(1, 0.35);
  },
  ({ o }) => {
    o(0, 0, 0.75);
    o(0, 0, 0.14);
  },
  ({ m, l, q }) => {
    m(0, 1);
    l(0, -1);
    q(0.95, -0.6, 0.1, 0.25);
  },
  ({ m, l }) => {
    m(-0.9, 0.8);
    l(0, -0.8);
    l(0.9, 0.8);
    l(-0.9, 0.8);
    m(-0.38, 0.1);
    l(0.38, 0.1);
  },
  ({ m, l }) => {
    m(-0.8, 0.8);
    l(-0.8, -0.8);
    l(0.8, -0.8);
    l(0.8, 0.8);
    m(-0.25, 0.8);
    l(-0.25, 0);
    l(0.25, 0);
    l(0.25, 0.8);
  },
  ({ m, q }) => {
    m(-0.9, 0.5);
    q(-0.5, -0.95, 0, 0);
    q(0.5, 0.95, 0.9, -0.5);
  },
];

export function glyph(c: Ctx, i: number, x: number, y: number, s: number): void {
  const pen: Pen = {
    m: (a, b) => c.moveTo(x + a * s, y + b * s),
    l: (a, b) => c.lineTo(x + a * s, y + b * s),
    q: (a, b, d, e) => c.quadraticCurveTo(x + a * s, y + b * s, x + d * s, y + e * s),
    o(a, b, r) {
      c.moveTo(x + (a + r) * s, y + b * s);
      c.arc(x + a * s, y + b * s, r * s, 0, 6.3);
    },
  };

  c.beginPath();
  GLYPHS[i % GLYPHS.length]?.(pen);
  c.stroke();
}

const CURVE_STEPS = 16;

// the points of a cubic curve after its first
function cubic(p: Point, a: Point, b: Point, c: Point): Point[] {
  const at = (k: 0 | 1, t: number) => {
    const u = 1 - t;
    return u * u * u * p[k] + 3 * u * u * t * a[k] + 3 * u * t * t * b[k] + t * t * t * c[k];
  };
  return Array.from({ length: CURVE_STEPS }, (_, i): Point => {
    const t = (i + 1) / CURVE_STEPS;
    return [at(0, t), at(1, t)];
  });
}

// a stroke through cubic curves laid end to end: the start, then three points for each
function stroke(...q: Point[]): Point[] {
  let pts = [q[0]];
  for (let i = 1; i < q.length; i += 3)
    pts = pts.concat(cubic(pts[pts.length - 1], q[i], q[i + 1], q[i + 2]));
  return pts;
}

// Thot in profile, facing the sum: crown and beak, throat, neck, back of the wig, then the wig's bands.
// Points are relative to the panel centre.
const IBIS: Point[][] = [
  stroke(
    [152, -50],
    [152, -66],
    [140, -74],
    [128, -74],
    [116, -74],
    [106, -66],
    [104, -56],
    [84, -52],
    [48, -30],
    [26, 24],
  ),
  stroke([26, 24], [52, -12], [80, -34], [108, -36]),
  stroke([108, -36], [116, -14], [104, 24], [100, 80]),
  stroke([152, -50], [164, -24], [170, 30], [172, 80]),
  ...Array.from({ length: 5 }, (_, i) => {
    const t = i / 4;
    const y = -16 + i * 21;
    const front = 112 - 10 * t;
    const back = 161 + 9 * t;
    return stroke([front, y], [front + 16, y + 9], [back - 16, y + 11], [back, y + 4]);
  }),
];

/** Strokes as much of Thot as `p` (0..1) has drawn, and returns where each unfinished stroke ends. */
export function ibis(c: Ctx, p: number): Point[] {
  const tips: Point[] = [];

  c.beginPath();
  IBIS.forEach((pts, i) => {
    const q = clamp(p * 1.5 - i * 0.06);
    if (q <= 0) return;

    const n = Math.max(1, Math.round(q * (pts.length - 1)));
    c.moveTo(WALLX + pts[0][0], pts[0][1]);
    for (let j = 1; j <= n; j++) c.lineTo(WALLX + pts[j][0], pts[j][1]);
    if (q < 1) tips.push(pts[n]);
  });
  c.stroke();
  return tips;
}

export function ibisEye(c: Ctx, open: number): void {
  const x = WALLX + EYE[0];
  const y = EYE[1];
  const h = 9 * Math.max(open, 0.08);

  c.beginPath();
  c.moveTo(x - 11, y);
  c.quadraticCurveTo(x, y - h, x + 11, y);
  c.quadraticCurveTo(x, y + h, x - 11, y);
  if (open > 0.3) {
    c.moveTo(x + 3.4 * open, y);
    c.arc(x, y, 3.4 * open, 0, 6.3);
  }
  c.stroke();
}

// a door carries its number as strokes, the gate carries the key
export function sealMark(c: Ctx, d: { n?: number }, x: number, y: number, r: number): void {
  c.beginPath();
  c.arc(x, y, r, 0, 6.3);
  c.moveTo(x + r * 0.74, y);
  c.arc(x, y, r * 0.74, 0, 6.3);

  if (d.n) {
    for (let i = 0; i < d.n; i++) {
      const px = x + (i - (d.n - 1) / 2) * r * 0.26;
      c.moveTo(px, y - r * 0.4);
      c.lineTo(px, y + r * 0.4);
    }
  } else {
    c.moveTo(x + r * 0.26, y - r * 0.18);
    c.arc(x, y - r * 0.18, r * 0.26, 0, 6.3);
    c.moveTo(x, y + r * 0.08);
    c.lineTo(x, y + r * 0.5);
    c.moveTo(x, y + r * 0.3);
    c.lineTo(x + r * 0.18, y + r * 0.3);
  }
  c.stroke();
}

// the winged sun over the doorway to the next floor
export function sunDisc(c: Ctx, x: number, y: number, r: number): void {
  c.beginPath();
  c.arc(x, y, r, 0, 6.3);
  for (const s of [-1, 1]) {
    c.moveTo(x + s * (r + 3), y);
    c.quadraticCurveTo(x + s * (r + 22), y - 7, x + s * (r + 42), y + 3);
    c.moveTo(x + s * (r + 3), y + 3);
    c.quadraticCurveTo(x + s * (r + 18), y + 2, x + s * (r + 30), y + 7);
  }
  c.stroke();
}
