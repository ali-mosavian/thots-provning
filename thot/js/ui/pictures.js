// The picture Thot shows beside a method: one bar of ten is an arch, one unit is a stroke.
// Each entry turns a small description into an SVG. A new picture is a new entry.
import { signPath, signWidth, tally } from '../engine/numerals.js';

const GOLD = '#ffe2a0', TURQ = '#5fe0cf';
const svg = (w, body) => `<svg viewBox="0 0 ${w} 64" fill="none" stroke="${GOLD}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" font-family="Manrope,sans-serif" font-weight="800">${body}</svg>`;
const strokes = (x, y, n, color = GOLD) => Array.from({ length: n }, (_, i) => `<path d="M${x + i * 7} ${y}v18" stroke="${color}"/>`).join('');
const arch = (x, y, color = GOLD) => `<path d="M${x} ${y + 18}v-10a7 7 0 0 1 14 0v10" stroke="${color}"/>`;
const arrow = x => `<path d="M${x} 32h22m-7 -6l7 6l-7 6" stroke="${GOLD}" opacity=".7"/>`;
const label = (x, y, s, size = 15) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${GOLD}" stroke="none">${s}</text>`;
const dots = (x, y, n, color = GOLD) => Array.from({ length: n }, (_, i) => `<circle cx="${x + i * 11}" cy="${y}" r="4" fill="${color}" stroke="none"/>`).join('');

const S = 24, MID = 32;   // the height of a counted sign, and the line it stands on
const sign = (place, x, cls) => `<path d="${signPath(place, x, MID, S)}"${cls ? ` class="${cls}"` : ''}`;

// Pictures that also stand on the tablet are drawn in the colour of whatever they stand on, with one accent.
const ACC = 'var(--acc,#5fe0cf)';
const ink = (w, h, body) => `<svg viewBox="0 0 ${Math.round(w)} ${h}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" font-family="Manrope,sans-serif" font-weight="800">${body}</svg>`;
const txt = (x, y, s, size = 11, fill = 'currentColor', anchor = 'middle') => `<text x="${+(+x).toFixed(1)}" y="${+(+y).toFixed(1)}" text-anchor="${anchor}" font-size="${size}" fill="${fill}" stroke="none">${s}</text>`;
const group = n => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');
const poly = (pts, extra = '') => `<path d="M${pts.map(p => p.join(' ')).join('L')}Z"${extra}/>`;
const ring = (n, r, turn = 0) => Array.from({ length: n }, (_, i) => { const a = turn + i * 2 * Math.PI / n; return [+(24 + r * Math.sin(a)).toFixed(1), +(24 - r * Math.cos(a)).toFixed(1)]; });
// The figures of the chamber of shapes, each in a box of 48.
export const SHAPES = {
  triangel: [[24, 6], [44, 42], [4, 42]], rätvinklig: [[8, 6], [8, 42], [44, 42]],
  kvadrat: [[7, 7], [41, 7], [41, 41], [7, 41]], vriden: ring(4, 22), rektangel: [[2, 12], [46, 12], [46, 36], [2, 36]], stående: [[13, 2], [35, 2], [35, 46], [13, 46]],
  parallellogram: [[13, 12], [46, 12], [35, 36], [2, 36]], parallelltrapets: [[15, 12], [33, 12], [45, 36], [3, 36]],
  femhörning: ring(5, 22), sexhörning: ring(6, 22, Math.PI / 6),
};

const PICTURES = {
  // The signs of the column being worked, in the script on the doors. Addition: each term's signs and what was carried in;
  // once the digit is written, ten of them fuse into one sign of the next place. Subtraction: what there is and, dimmed,
  // what to take; with too few, a sign of the next place breaks into ten, and what is taken fades.
  count({ place, groups, carried = 0, have, take, lend, done }) {
    if (!signWidth(place + 1)) return '';   // the script has no sign beyond the lotus
    const w = signWidth(place) * S, slot = signWidth(place + 1) * S + 14, next = sign(place + 1, (slot - 14) / 2);
    let x = slot, out = '';
    if (groups) {
      const all = [...groups, carried], fuse = done && all.reduce((a, b) => a + b) > 9;
      let k = 0;
      all.forEach((n, g) => {
        for (let i = 0; i < n; i++, k++, x += w) out += fuse && k < 10 ? sign(place, x + w / 2, 'fuse') + ` style="--dx:${Math.round(slot / 2 - x - w / 2)}px"/>` : sign(place, x + w / 2, g == groups.length ? 'lent' : '') + '/>';
        if (n) x += 12;
      });
      if (fuse) out += next + ' class="lent born"/>';
    } else {
      const fresh = done && lend ? 10 : 0, n = fresh + have;
      if (fresh) out += next + ' class="lent break"/>';
      for (let i = 0; i < n; i++, x += w) out += sign(place, x + w / 2, [i < fresh ? 'lent born' : '', done && i >= n - take ? 'gone' : ''].join(' ').trim()) + '/>';
      out += `<path d="M${x + 10} ${MID}h12"/>`; x += 34;
      for (let i = 0; i < take; i++, x += w) out += sign(place, x + w / 2, 'dim') + '/>';
    }
    return svg(Math.round(x + 6), out);
  },
  // rows of dots: the first `split` rows are the part already known, and `hollow` more rows are counted and taken away again
  grid({ rows, cols, split = 0, hollow = 0 }) {
    const all = rows + hollow, p = Math.min(11, 60 / all), r = p * .36;
    return svg(Math.round(cols * p + 6), Array.from({ length: all }, (_, i) => Array.from({ length: cols }, (_, j) =>
      `<circle cx="${+(3 + p / 2 + j * p).toFixed(1)}" cy="${+(32 + (i - (all - 1) / 2) * p).toFixed(1)}" r="${+r.toFixed(1)}" `
      + (i < rows ? `fill="${i < (split || rows) ? GOLD : TURQ}" stroke="none"/>` : `stroke="${GOLD}" stroke-width="1" opacity=".5"/>`)).join('')).join(''));
  },
  // ten strokes become one arch (up), or one arch breaks into ten strokes (down)
  swap({ dir, ones }) {
    if (dir == 'down') return svg(ones * 7 + 142, arch(4, 23, TURQ) + arrow(26) + strokes(60, 23, 10, TURQ) + strokes(136, 23, ones));
    const rest = ones - 10, x = 82 + rest * 7;
    return svg(x + 52, strokes(4, 23, 10, TURQ) + strokes(80, 23, rest) + arrow(x) + arch(x + 32, 23, TURQ));
  },
  // a field split into tens and ones, each multiplied on its own
  field({ a, m }) {
    const tens = a - a % 10, ones = a % 10, w = 150;
    return svg(260, `<rect x="24" y="18" width="${w}" height="40"/><rect x="${24 + w}" y="18" width="46" height="40" stroke="${TURQ}"/>`
      + label(24 + w / 2, 13, tens, 12) + label(47 + w, 13, ones, 12) + label(11, 43, m, 12) + label(24 + w / 2, 44, tens * m) + label(47 + w, 44, ones * m));
  },
  // n equal piles, each with the quotient's tens and ones
  piles({ n, tens, ones }) {
    const w = tens * 18 + ones * 7 + 14;
    return svg(n * (w + 10), Array.from({ length: n }, (_, i) => {
      const x = i * (w + 10) + 2;
      return `<rect x="${x}" y="14" width="${w}" height="36" rx="10" opacity=".55"/>` + Array.from({ length: tens }, (_, t) => arch(x + 8 + t * 18, 23, TURQ)).join('') + strokes(x + 10 + tens * 18, 23, ones);
    }).join(''));
  },
  // n piles of q, and what is left over beside them
  rest({ n, q, r }) {
    const w = q * 11 + 9;
    return svg(n * (w + 8) + r * 11 + 12, Array.from({ length: n }, (_, i) => `<rect x="${i * (w + 8) + 2}" y="20" width="${w}" height="24" rx="12" opacity=".55"/>` + dots(i * (w + 8) + 12, 32, q)).join('')
      + dots(n * (w + 8) + 10, 32, r, TURQ));
  },
  // the balance: the equals sign means the same weight on both sides
  scale({ left, right }) {
    return svg(300, `<path d="M70 14H230M150 14V54M132 54H168M70 14l-18 22M70 14l18 22M230 14l-18 22M230 14l18 22M46 36a24 8 0 0 0 48 0zM206 36a24 8 0 0 0 48 0z"/>`
      + label(70, 62, left, 14) + label(230, 62, right, 14));
  },
  // a knotted rope: a number at some knots, and an arrow at the one asked for. `at` counts knots from the left and may fall between two.
  rope({ from, step, n, shown = [0, n], at }) {
    const x = i => 22 + i * 276 / n;
    return ink(320, 64, `<path d="M10 36H310"/>` + Array.from({ length: n + 1 }, (_, i) => `<circle cx="${+x(i).toFixed(1)}" cy="36" r="${shown.includes(i) ? 4 : 2.6}" fill="currentColor" stroke="none"/>`).join('')
      + shown.map(i => txt(x(i), 60, group(from + i * step), 14)).join('')
      + (at == null ? '' : `<path d="M${+x(at).toFixed(1)} 4v22m-5 -6l5 6l5 -6" stroke="${ACC}" stroke-width="2.5"/>`));
  },
  // leaps along a line: what stands at each stop, and how long each leap is
  hops({ marks, hops }) {
    const x = i => 34 + i * 232 / (marks.length - 1);
    return ink(300, 64, `<path d="M14 44H286"/>` + marks.map((m, i) => `<circle cx="${x(i)}" cy="44" r="3.4" fill="currentColor" stroke="none"/>` + txt(x(i), 61, m)).join('')
      + hops.map((h, i) => `<path d="M${x(i)} 39Q${(x(i) + x(i + 1)) / 2} 6 ${x(i + 1)} 39m-7 -3l7 3l-2 -7" stroke="${ACC}"/>` + txt((x(i) + x(i + 1)) / 2, 14, h, 11, ACC)).join(''));
  },
  // the places of a number, each digit in its own; `at` marks one place, and `to` is the number once its digits have moved
  places({ n, at, to }) {
    const C = Math.max(4, String(n).length, String(to ?? 0).length), x = p => (C - 1 - p) * 42 + 24, names = ['en', 'tio', 'hundra', 'tusen', 'tiotusen', 'hundratusen'];
    const row = (v, y, mark) => [...String(v)].reverse().map((d, p) => txt(x(p), y, d, 17, p == mark || mark === true ? ACC : 'currentColor')).join('');
    return ink(C * 42 + 6, 64, Array.from({ length: C }, (_, p) => txt(x(p), 10, names[p], 8) + (p ? `<path d="M${x(p) + 21} 2V62" opacity=".35" stroke-width="1"/>` : '')).join('')
      + (to == null ? row(n, 44, at) : row(n, 34) + row(to, 58, true)));
  },
  // a number in the signs on the doors, the largest sign first
  signs({ n }) {
    const s = 24; let x = 8, out = '';
    tally(n).map((k, p) => [k, p]).reverse().forEach(([k, p]) => {
      if (!k) return;
      const w = signWidth(p) * s, top = k > 4 ? Math.ceil(k / 2) : k;
      for (const [m, y] of k > 4 ? [[top, 32 - .58 * s], [k - top, 32 + .58 * s]] : [[k, 32]]) for (let j = 0; j < m; j++) out += `<path d="${signPath(p, x + w / 2 + j * w, y, k > 4 ? s * .92 : s)}"/>`;
      x += top * w + 14;
    });
    return ink(x - 4, 64, out);
  },
  // a clock face: the short hand for the hour, the long one for the minutes
  clock({ h, m }) {
    const at = (deg, r) => { const a = deg * Math.PI / 180; return [+(48 + r * Math.sin(a)).toFixed(1), +(48 - r * Math.cos(a)).toFixed(1)]; };
    return ink(96, 96, `<circle cx="48" cy="48" r="45"/>` + Array.from({ length: 60 }, (_, i) => i % 5 ? `<path d="M${at(i * 6, 43)}L${at(i * 6, 41)}" stroke-width="1" opacity=".6"/>` : `<path d="M${at(i * 6, 44)}L${at(i * 6, 39)}"/>`).join('')
      + Array.from({ length: 12 }, (_, i) => { const [x, y] = at((i + 1) * 30, 31.5); return txt(x, y + 3.6, i + 1, 10); }).join('')
      + `<path d="M48 48L${at((h % 12 + m / 60) * 30, 20)}" stroke-width="4"/><path d="M48 48L${at(m * 6, 34)}" stroke="${ACC}" stroke-width="2.5"/><circle cx="48" cy="48" r="2.5" fill="currentColor"/>`);
  },
  // a bar chart: read the steps of the axis first. `level` draws the line all bars reach when they are evened out.
  bars({ step, vals, names, level }) {
    const top = Math.max(Math.ceil(Math.max(...vals) / step), 2), y = v => +(80 - v / step * 70 / top).toFixed(1), w = 34 + vals.length * 44;
    return ink(w, 96, Array.from({ length: top + 1 }, (_, i) => `<path d="M30 ${y(i * step)}H${w - 4}" stroke-width="1" opacity="${i ? .35 : 1}"/>` + txt(25, y(i * step) + 3, i * step, 8, 'currentColor', 'end')).join('')
      + vals.map((v, i) => `<rect x="${40 + i * 44}" y="${y(v)}" width="26" height="${+(80 - y(v)).toFixed(1)}" fill="${ACC}" fill-opacity=".5" stroke="${ACC}"/>` + txt(53 + i * 44, 92, names[i], 8)).join('')
      + (level == null ? '' : `<path d="M30 ${y(level)}H${w - 4}" stroke-dasharray="5 4"/>`));
  },
  // a loaf cut in equal parts, some of them taken
  bread({ n, k }) {
    const w = 240 / n;
    return ink(260, 64, Array.from({ length: k }, (_, i) => `<rect x="${+(10 + i * w).toFixed(1)}" y="14" width="${+w.toFixed(1)}" height="36" fill="${ACC}" fill-opacity=".55" stroke="none"/>`).join('')
      + `<rect x="10" y="14" width="240" height="36" rx="5"/>` + Array.from({ length: n - 1 }, (_, i) => `<path d="M${+(10 + (i + 1) * w).toFixed(1)} 14V50"/>`).join(''));
  },
  // a measuring rod in centimetres with a stretch laid along it, both in millimetres
  ruler({ from = 0, to, cm = 7 }) {
    const x = mm => 12 + mm * 4;
    return ink(cm * 40 + 24, 64, `<path d="M${x(from)} 12H${x(to)}M${x(from)} 6v12M${x(to)} 6v12" stroke="${ACC}" stroke-width="3"/><rect x="4" y="28" width="${cm * 40 + 16}" height="32" rx="3"/>`
      + Array.from({ length: cm * 10 + 1 }, (_, i) => `<path d="M${x(i)} 28v${i % 10 ? i % 5 ? 5 : 8 : 12}" stroke-width="1"/>`).join('') + Array.from({ length: cm + 1 }, (_, i) => txt(x(i * 10), 55, i, 12)).join(''));
  },
  // the steps between units: every step down is so many times more
  stairs({ units, by, from, to }) {
    const lo = Math.min(from, to), hi = Math.max(from, to), x = i => 8 + i * 78, y = i => 4 + i * (36 / (units.length - 1));
    return ink(units.length * 78 - 14, 64, units.map((u, i) => `<rect x="${x(i)}" y="${+y(i).toFixed(1)}" width="48" height="22" rx="4"${i >= lo && i <= hi ? ` stroke="${ACC}"` : ''}/>` + txt(x(i) + 24, y(i) + 15, u, 11, i >= lo && i <= hi ? ACC : 'currentColor')
      + (i ? txt(x(i) - 15, y(i - .5) + 14, (to > from ? '· ' : '/ ') + by[i - 1], 9, i > lo && i <= hi ? ACC : 'currentColor') : '')).join(''));
  },
  // figures in a row
  shapes({ list }) {
    return ink(list.length * 56 + 4, 64, list.map((name, i) => `<g transform="translate(${6 + i * 56} 8)">${poly(SHAPES[name])}</g>`).join(''));
  },
  // a field seen from above: its sides named, or laid with tiles to count
  rect({ w, h, unit = '', tiles, sides = 2 }) {
    const k = Math.min(150 / w, 62 / h), W = +(w * k).toFixed(1), H = +(h * k).toFixed(1), x = +((190 - W) / 2 + 12).toFixed(1), y = +((96 - H) / 2 + 4).toFixed(1);
    return ink(200, 96, `<rect x="${x}" y="${y}" width="${W}" height="${H}"${tiles ? ` fill="${ACC}" fill-opacity=".25"` : ''}/>`
      + (tiles ? Array.from({ length: w - 1 }, (_, i) => `<path d="M${+(x + (i + 1) * k).toFixed(1)} ${y}v${H}" stroke-width="1"/>`).join('') + Array.from({ length: h - 1 }, (_, i) => `<path d="M${x} ${+(y + (i + 1) * k).toFixed(1)}h${W}" stroke-width="1"/>`).join('') : '')
      + (sides ? txt(x + W / 2, y - 5, `${w} ${unit}`, 10) : '') + (sides > 1 ? txt(x - 5, y + H / 2 + 4, `${h} ${unit}`, 10, 'currentColor', 'end') : ''));
  },
  // a three-sided field with the length of every side
  tri({ sides: [a, b, c], unit }) {
    return ink(200, 96, poly([[40, 80], [170, 80], [80, 16]]) + txt(105, 93, `${a} ${unit}`, 10) + txt(134, 44, `${b} ${unit}`, 10, 'currentColor', 'start') + txt(52, 44, `${c} ${unit}`, 10, 'currentColor', 'end'));
  },
};

export const picture = p => p ? PICTURES[p.kind](p) : '';
