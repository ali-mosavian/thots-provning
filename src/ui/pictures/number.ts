// Pictures of numbers: along a line, in their places, and as parts of a whole.
import { ACC, group, ink, repeat, tenths, txt } from './pen.ts';
import type { Drawer } from './types.ts';

// a knotted rope: a number at some knots, and an arrow at the one asked for.
// `at` counts knots from the left and may fall between two.
export const rope: Drawer<'rope'> = ({ from, step, n, shown = [0, n], at }) => {
  const x = (i: number) => 22 + (i * 276) / n;

  const knots = repeat(
    n + 1,
    i =>
      `<circle cx="${tenths(x(i))}" cy="36" r="${shown.includes(i) ? 4 : 2.6}" fill="currentColor" stroke="none"/>`,
  );
  const numbers = shown.map(i => txt(x(i), 60, group(from + i * step), 14)).join('');
  const arrow =
    at == null ? '' : `<path d="M${tenths(x(at))} 4v22m-5 -6l5 6l5 -6" stroke="${ACC}" stroke-width="2.5"/>`;

  return ink(320, 64, `<path d="M10 36H310"/>` + knots + numbers + arrow);
};

// leaps along a line: what stands at each stop, and how long each leap is
export const hops: Drawer<'hops'> = ({ marks, hops }) => {
  const x = (i: number) => 34 + (i * 232) / (marks.length - 1);
  const between = (i: number) => (x(i) + x(i + 1)) / 2;

  const stops = marks
    .map(
      (m, i) => `<circle cx="${x(i)}" cy="44" r="3.4" fill="currentColor" stroke="none"/>` + txt(x(i), 61, m),
    )
    .join('');
  const leaps = hops
    .map(
      (h, i) =>
        `<path d="M${x(i)} 39Q${between(i)} 6 ${x(i + 1)} 39m-7 -3l7 3l-2 -7" stroke="${ACC}"/>` +
        txt(between(i), 14, h, 11, ACC),
    )
    .join('');

  return ink(300, 64, `<path d="M14 44H286"/>` + stops + leaps);
};

const PLACE_NAMES = ['en', 'tio', 'hundra', 'tusen', 'tiotusen', 'hundratusen'];
const PLACE_WIDTH = 42;

// the places of a number, each digit in its own; `at` marks one
// place, and `to` is the number once its digits have moved
export const places: Drawer<'places'> = ({ n, at, to }) => {
  const columns = Math.max(4, String(n).length, String(to ?? 0).length);
  const x = (place: number) => (columns - 1 - place) * PLACE_WIDTH + 24;

  // `mark` is the place written in the accent, or true for every place
  const row = (v: number, y: number, mark?: number | true) =>
    [...String(v)]
      .reverse()
      .map((digit, place) =>
        txt(x(place), y, digit, 17, mark === true || place === mark ? ACC : 'currentColor'),
      )
      .join('');

  const heads = repeat(columns, place => {
    const divider = place ? `<path d="M${x(place) + 21} 2V62" opacity=".35" stroke-width="1"/>` : '';
    return txt(x(place), 10, PLACE_NAMES[place], 8) + divider;
  });

  return ink(
    columns * PLACE_WIDTH + 6,
    64,
    heads + (to == null ? row(n, 44, at) : row(n, 34) + row(to, 58, true)),
  );
};

// a loaf cut in equal parts, some of them taken
export const bread: Drawer<'bread'> = ({ n, k }) => {
  const w = 240 / n;

  const taken = repeat(
    k,
    i =>
      `<rect x="${tenths(10 + i * w)}" y="14" width="${tenths(w)}" height="36" fill="${ACC}" fill-opacity=".55" stroke="none"/>`,
  );
  const cuts = repeat(n - 1, i => `<path d="M${tenths(10 + (i + 1) * w)} 14V50"/>`);

  return ink(260, 64, taken + `<rect x="10" y="14" width="240" height="36" rx="5"/>` + cuts);
};
