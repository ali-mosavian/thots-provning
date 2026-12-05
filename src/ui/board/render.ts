// Draws a problem's layout as a sheet of boxes, and keeps hold of what it drew.
import type { Box, Fraction, InputBox, Layout, Part, Picture, Problem } from '../../math/types.ts';
import { el } from '../dom.ts';
import { picture } from '../pictures.ts';
import type { Skin } from '../types.ts';

export interface Sheet {
  // the boxes the player writes in, by id
  cells: Record<string, HTMLElement>;
  // what stands written from the start, in the order it is drawn
  shown: HTMLElement[];
  rules: HTMLElement[];
}

export const blankSheet = (): Sheet => ({ cells: {}, shown: [], rules: [] });

// What a layout is drawn with.
interface Pen {
  root: HTMLElement;
  rule(tag: string, cls: string): HTMLElement;
  cell(c: Box | null, small?: boolean): HTMLElement;
  part(p: Part): HTMLElement;
}

type LayoutKind = Layout['kind'];
type LayoutOf<K extends LayoutKind> = Extract<Layout, { kind: K }>;

// One renderer per layout kind. A new kind of sheet is a new entry here.
const LAYOUTS: { [K in LayoutKind]: (layout: LayoutOf<K>, pen: Pen) => void } = {
  grid(layout, pen) {
    pen.root.style.setProperty('--c', String(layout.cols));

    for (const row of layout.rows) {
      if ('line' in row) pen.root.append(pen.rule('div', 'line'));
      else row.cells.forEach(c => pen.root.append(pen.cell(c, row.sm)));
    }
  },

  inline(layout, pen) {
    let row = el('div', 'row');

    for (const p of layout.parts) {
      if (p === '\n') {
        pen.root.append(row);
        row = el('div', 'row');
      } else row.append(pen.part(p));
    }
    pen.root.append(row);
  },
};

const lay = <K extends LayoutKind>(kind: K, layout: LayoutOf<K>, pen: Pen): void =>
  LAYOUTS[kind](layout, pen);

// A picture that is part of the question: as tall as its drawing asks in the sheet's own unit,
// but never so wide that a phone must shrink the whole sheet.
function pictureBox(pic: Picture): HTMLElement {
  const box = el('span', 'pix fx');
  box.innerHTML = picture(pic);

  const [, , w, h] = (box.firstElementChild?.getAttribute('viewBox') ?? '').split(' ').map(Number);
  box.style.setProperty('--k', String(Math.min(h / 27, (6.4 * h) / w)));
  return box;
}

// A box lifted to the shoulder needs room above the fraction. A word counts as lifted too: the JavaScript
// asked every part for `sup`, which a string answers with String.prototype.sup, and the sheet of a division
// with a rest is laid out with that room.
const lifts = (p: Part): boolean => typeof p == 'string' || ('sup' in p && !!p.sup);

function createPen(root: HTMLElement, skin: Skin, sheet: Sheet): Pen {
  const written = (d: HTMLElement) => {
    sheet.shown.push(d);
    return d;
  };

  function inputBox(c: InputBox, small: string): HTMLElement {
    const box = el(skin == 'slab' ? 'button' : 'div', 'c in' + small);
    box.dataset.id = c.id;
    box.setAttribute('aria-label', small ? 'Minnessiffra' : 'Svarsruta');
    sheet.cells[c.id] = box;
    return box;
  }

  function fraction({ frac: [over, under] }: Fraction): HTMLElement {
    const whole = el('span', 'frac');
    const num = el('span', 'num');
    const den = el('span', 'den');

    over.forEach(p => num.append(pen.part(p)));
    under.forEach(p => den.append(pen.part(p)));
    if (over.some(lifts)) whole.classList.add('lifted');

    whole.append(num, pen.rule('span', 'bar'), den);
    return whole;
  }

  const pen: Pen = {
    root,

    rule(tag, cls) {
      const rule = el(tag, cls);
      sheet.rules.push(rule);
      return rule;
    },

    cell(c, sm) {
      const small = sm || c?.sm ? ' sm' : '';
      if (!c) return el('div', 'c' + small);

      const box =
        'id' in c ? inputBox(c, small) : written(el('div', 'c fx' + small + (c.cls ? ' ' + c.cls : ''), c.v));
      if (c.col != null) box.dataset.col = String(c.col);
      if (c.ring) box.dataset.ring = '';
      if (!c.sup) return box;

      const lift = el('span', 'sup');
      lift.append(box);
      return lift;
    },

    part(p) {
      if (typeof p == 'string') return written(el('span', 'tx fx', p));
      if ('pic' in p) return written(pictureBox(p.pic));
      if ('frac' in p) return fraction(p);
      return pen.cell(p);
    },
  };

  return pen;
}

export function renderSheet(root: HTMLElement, p: Problem, skin: Skin): Sheet {
  const sheet = blankSheet();
  root.className = `sheet ${p.layout.kind} ${skin}`;
  root.replaceChildren();

  // the task in words, or the whole expression when the sheet works on one part of it
  if (p.layout.story) {
    const story = el('p', 'story fx', p.layout.story);
    sheet.shown.push(story);
    root.append(story);
  }

  lay(p.layout.kind, p.layout, createPen(root, skin, sheet));
  return sheet;
}
