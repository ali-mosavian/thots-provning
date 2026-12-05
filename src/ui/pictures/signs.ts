// Pictures in the script on the doors: a column counted out sign by sign, and a whole number.
import { signPath, signWidth, tally } from '../../engine/numerals.ts';
import type { AddCount, SubCount } from '../../math/types.ts';
import { gilt, ink } from './pen.ts';
import type { Drawer } from './types.ts';

const S = 24; // the height of a counted sign
const MID = 32; // the line it stands on
const GROUP_GAP = 12;
const FULL = 10; // so many signs are one of the next place

function sign(place: number, x: number, cls = '', style = ''): string {
  const classed = cls ? ` class="${cls}"` : '';
  const styled = style ? ` style="${style}"` : '';
  return `<path d="${signPath(place, x, MID, S)}"${classed}${styled}/>`;
}

// Where a column is drawn: the width of one of its signs, and the
// room kept at the left for a sign of the next place.
interface Column {
  place: number;
  w: number;
  slot: number;
}

// What was drawn, and where the next mark would stand.
interface Drawn {
  marks: string;
  x: number;
}

const nextSign = ({ place, slot }: Column, cls: string) => sign(place + 1, (slot - 14) / 2, cls);

// Each term's signs and what was carried in; once the digit is
// written, ten of them fuse into one sign of the next place.
function sum(col: Column, { groups, carried }: AddCount, done?: boolean): Drawn {
  const { place, w, slot } = col;
  const all = [...groups, carried];
  const fuse = !!done && all.reduce((a, b) => a + b) >= FULL;

  let x = slot;
  let marks = '';
  let drawn = 0;
  all.forEach((n, g) => {
    for (let i = 0; i < n; i++, drawn++, x += w) {
      const mid = x + w / 2;
      // a fusing sign is told how far it has to go to the slot
      if (fuse && drawn < FULL)
        marks += sign(place, mid, 'fuse', `--dx:${Math.round(slot / 2 - x - w / 2)}px`);
      else marks += sign(place, mid, g == groups.length ? 'lent' : '');
    }
    if (n) x += GROUP_GAP;
  });
  if (fuse) marks += nextSign(col, 'lent born');

  return { marks, x };
}

// What there is and, dimmed, what to take; with too few, a sign of the
// next place breaks into ten, and what is taken fades.
function difference(col: Column, { have, take, lend }: SubCount, done?: boolean): Drawn {
  const { place, w, slot } = col;
  const fresh = done && lend ? FULL : 0;
  const n = fresh + have;

  let x = slot;
  let marks = fresh ? nextSign(col, 'lent break') : '';
  for (let i = 0; i < n; i++, x += w) {
    const lent = i < fresh ? 'lent born' : '';
    const gone = done && i >= n - take ? 'gone' : '';
    marks += sign(place, x + w / 2, [lent, gone].join(' ').trim());
  }

  marks += `<path d="M${x + 10} ${MID}h12"/>`;
  x += 34;
  for (let i = 0; i < take; i++, x += w) marks += sign(place, x + w / 2, 'dim');

  return { marks, x };
}

// The signs of the column being worked: a sum, or a difference.
export const count: Drawer<'count'> = p => {
  const width = signWidth(p.place);
  const nextWidth = signWidth(p.place + 1);
  if (!width || !nextWidth) return ''; // the script has no sign beyond the lotus

  const col: Column = { place: p.place, w: width * S, slot: nextWidth * S + 14 };
  const { marks, x } = 'groups' in p ? sum(col, p, p.done) : difference(col, p, p.done);
  return gilt(Math.round(x + 6), marks);
};

// a number in the signs on the doors, the largest sign first
export const signs: Drawer<'signs'> = ({ n }) => {
  let x = 8;
  let marks = '';

  tally(n)
    .map((k, place) => ({ k, place }))
    .reverse()
    .forEach(({ k, place }) => {
      if (!k) return;
      const w = (signWidth(place) ?? 0) * S;
      // five or more of a sign stand in two rows
      const two = k > 4;
      const top = two ? Math.ceil(k / 2) : k;
      const rows = two
        ? [
            [top, MID - 0.58 * S],
            [k - top, MID + 0.58 * S],
          ]
        : [[k, MID]];

      for (const [m, y] of rows) {
        for (let j = 0; j < m; j++) {
          marks += `<path d="${signPath(place, x + w / 2 + j * w, y, two ? S * 0.92 : S)}"/>`;
        }
      }
      x += top * w + 14;
    });

  return ink(x - 4, 64, marks);
};
