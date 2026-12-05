// Pictures to read a measure from: a clock, a measuring rod, the steps between units, a bar chart.
import { ACC, ink, NBSP, repeat, tenths, txt } from './pen.ts';
import type { Corner, Drawer } from './types.ts';

// a point of the clock face, `deg` degrees clockwise from twelve and r from the middle
function dial(deg: number, r: number): Corner {
  const a = (deg * Math.PI) / 180;
  return [tenths(48 + r * Math.sin(a)), tenths(48 - r * Math.cos(a))];
}

// a clock face: the short hand for the hour, the long one for the minutes
export const clock: Drawer<'clock'> = ({ h, m }) => {
  const at = (deg: number, r: number) => dial(deg, r).join(',');

  const ticks = repeat(60, i =>
    i % 5
      ? `<path d="M${at(i * 6, 43)}L${at(i * 6, 41)}" stroke-width="1" opacity=".6"/>`
      : `<path d="M${at(i * 6, 44)}L${at(i * 6, 39)}"/>`,
  );
  const hours = repeat(12, i => {
    const [x, y] = dial((i + 1) * 30, 31.5);
    return txt(x, y + 3.6, i + 1, 10);
  });
  const hands =
    `<path d="M48 48L${at(((h % 12) + m / 60) * 30, 20)}" stroke-width="4"/>` +
    `<path d="M48 48L${at(m * 6, 34)}" stroke="${ACC}" stroke-width="2.5"/>` +
    `<circle cx="48" cy="48" r="2.5" fill="currentColor"/>`;

  return ink(96, 96, `<circle cx="48" cy="48" r="45"/>` + ticks + hours + hands);
};

// a bar chart: read the steps of the axis first. `level` draws
// the line all bars reach when they are evened out.
export const bars: Drawer<'bars'> = ({ step, vals, names, level }) => {
  const top = Math.max(Math.ceil(Math.max(...vals) / step), 2);
  const y = (v: number) => tenths(80 - ((v / step) * 70) / top);
  const w = 34 + vals.length * 44;

  const axis = repeat(
    top + 1,
    i =>
      `<path d="M30 ${y(i * step)}H${w - 4}" stroke-width="1" opacity="${i ? 0.35 : 1}"/>` +
      txt(25, y(i * step) + 3, i * step, 8, 'currentColor', 'end'),
  );
  const columns = vals
    .map(
      (v, i) =>
        `<rect x="${40 + i * 44}" y="${y(v)}" width="26" height="${tenths(80 - y(v))}" fill="${ACC}" fill-opacity=".5" stroke="${ACC}"/>` +
        txt(53 + i * 44, 92, names[i], 8),
    )
    .join('');
  const evened = level == null ? '' : `<path d="M30 ${y(level)}H${w - 4}" stroke-dasharray="5 4"/>`;

  return ink(w, 96, axis + columns + evened);
};

// a measuring rod in centimetres with a stretch laid along it, both in millimetres
export const ruler: Drawer<'ruler'> = ({ from = 0, to, cm = 7 }) => {
  const x = (mm: number) => 12 + mm * 4;
  // a longer tick at every half centimetre, the longest at every whole one
  const tick = (mm: number) => (mm % 10 ? (mm % 5 ? 5 : 8) : 12);

  const stretch = `<path d="M${x(from)} 12H${x(to)}M${x(from)} 6v12M${x(to)} 6v12" stroke="${ACC}" stroke-width="3"/>`;
  const rod = `<rect x="4" y="28" width="${cm * 40 + 16}" height="32" rx="3"/>`;
  const ticks = repeat(cm * 10 + 1, mm => `<path d="M${x(mm)} 28v${tick(mm)}" stroke-width="1"/>`);
  const numbers = repeat(cm + 1, i => txt(x(i * 10), 55, i, 12));

  return ink(cm * 40 + 24, 64, stretch + rod + ticks + numbers);
};

// the steps between units: every step down is so many times more
export const stairs: Drawer<'stairs'> = ({ units, by, from, to }) => {
  const lo = Math.min(from, to);
  const hi = Math.max(from, to);
  const x = (i: number) => 8 + i * 78;
  const y = (i: number) => 4 + i * (36 / (units.length - 1));
  const sign = (to > from ? '·' : '/') + NBSP;

  const step = (unit: string, i: number) => {
    const walked = i >= lo && i <= hi;
    const box =
      `<rect x="${x(i)}" y="${tenths(y(i))}" width="48" height="22" rx="4"${walked ? ` stroke="${ACC}"` : ''}/>` +
      txt(x(i) + 24, y(i) + 15, unit, 11, walked ? ACC : 'currentColor');
    if (!i) return box;

    const factor = txt(
      x(i) - 15,
      y(i - 0.5) + 14,
      sign + by[i - 1],
      9,
      i > lo && i <= hi ? ACC : 'currentColor',
    );
    return box + factor;
  };

  return ink(units.length * 78 - 14, 64, units.map(step).join(''));
};
