// Egyptian numerals as carved lines. A stroke is 1, a heel bone 10, a coil of rope 100, a lotus 1000;
// a number is that many of each. Five or more of a sign stand in two rows, as the scribes wrote them.

// One sign per place, ones first: its width in sign heights, and its path centred on (x, y) at height s.
const SIGNS = [
  [.34, (c, x, y, s) => { c.moveTo(x, y - s / 2); c.lineTo(x, y + s / 2); }],
  [.8, (c, x, y, s) => { c.moveTo(x - .28 * s, y + s / 2); c.lineTo(x - .28 * s, y - .1 * s); c.arc(x, y - .1 * s, .28 * s, Math.PI, 0); c.lineTo(x + .28 * s, y + s / 2); }],
  [1.05, (c, x, y, s) => {
    const cx = x - .06 * s, cy = y - .1 * s;
    for (let a = 0; a <= 2.5 * Math.PI + .01; a += Math.PI / 12) { const r = (.05 + .124 * a / Math.PI) * s; c.lineTo(cx + r * Math.cos(a - Math.PI / 2), cy + r * Math.sin(a - Math.PI / 2)); }
    c.quadraticCurveTo(cx + .37 * s, y + .32 * s, x + .46 * s, y + s / 2);
  }],
  [.8, (c, x, y, s) => {
    c.moveTo(x - .3 * s, y + .22 * s); c.quadraticCurveTo(x - .3 * s, y + s / 2, x, y + s / 2); c.lineTo(x, y - s / 2);
    for (const k of [-1, 1]) { c.moveTo(x, y - .12 * s); c.quadraticCurveTo(x + k * .08 * s, y - .4 * s, x + k * .28 * s, y - .46 * s); }
  }],
];
const GAP = .45, ROW = 2.35;   // between places, and from one number down to the next, in sign heights

// A sign as an SVG path, and how wide it is in sign heights.
export function signPath(place, x, y, s) {
  const d = [], n = v => +v.toFixed(1);
  SIGNS[place][1]({
    moveTo: (a, b) => d.push(`M${n(a)} ${n(b)}`), lineTo: (a, b) => d.push(`${d.length ? 'L' : 'M'}${n(a)} ${n(b)}`),
    quadraticCurveTo: (a, b, c, e) => d.push(`Q${n(a)} ${n(b)} ${n(c)} ${n(e)}`),
    // the signs only use half circles, drawn clockwise
    arc: (cx, cy, r, a0, a1) => d.push(`A${n(r)} ${n(r)} 0 0 1 ${n(cx + r * Math.cos(a1))} ${n(cy + r * Math.sin(a1))}`),
  }, x, y, s);
  return d.join('');
}
export const signWidth = place => SIGNS[place]?.[0];

// how many of each sign a number takes, ones first
export const tally = n => SIGNS.map((_, p) => Math.floor(n / 10 ** p) % 10);
const across = k => k > 4 ? Math.ceil(k / 2) : k;

// Draws the numbers under each other, centred on the origin within w by h, ones under ones.
// Returns false, having drawn nothing, for a number this script cannot write.
export function numerals(c, numbers, w, h) {
  if (!numbers.length || numbers.some(n => !Number.isInteger(n) || n < 1 || n >= 10 ** SIGNS.length)) return false;
  const rows = numbers.map(tally), wide = SIGNS.map(([sw], p) => Math.max(...rows.map(r => across(r[p]))) * sw);
  const total = wide.reduce((a, b) => a + b) + GAP * (wide.filter(Boolean).length - 1);
  const s = Math.min(w / total, h / (ROW * rows.length - .25));
  c.lineWidth = Math.min(3, Math.max(1.6, s * .13));
  let right = total * s / 2;
  wide.forEach((cw, p) => {
    if (!cw) return;
    const [sw, path] = SIGNS[p], cx = right - cw * s / 2;
    rows.forEach((r, i) => {
      const y = (i - (rows.length - 1) / 2) * ROW * s, top = across(r[p]), lines = r[p] > 4 ? [[top, y - .56 * s], [r[p] - top, y + .56 * s]] : [[top, y]];
      for (const [n, ly] of lines) for (let j = 0; j < n; j++) { c.beginPath(); path(c, cx + (j - (n - 1) / 2) * sw * s, ly, s); c.stroke(); }
    });
    right -= (cw + GAP) * s;
  });
  return true;
}
