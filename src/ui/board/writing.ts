// What is written and marked on a sheet: the digits in its boxes,
// the selected box, the column in focus, the ring.
import type { Col, Step } from '../../math/types.ts';
import { retrigger } from '../dom.ts';
import type { Board } from '../types.ts';
import { belongsTo } from './columns.ts';
import { nearest } from './navigate.ts';
import { blankSheet } from './render.ts';
import type { Sheet } from './render.ts';
import { createRingOverlay } from './ring-overlay.ts';

type Marks = 'vals' | 'sel' | 'set' | 'clear' | 'select' | 'ring' | 'focus' | 'flag' | 'unflag' | 'neighbor';

export interface Writing extends Pick<Board, Marks> {
  // Starts over on a newly drawn sheet.
  begin(sheet: Sheet, steps: readonly Step[]): void;
  // The ring is measured in the sheet's boxes: it is drawn again when they change size.
  redraw(): void;
}

export function createWriting(root: HTMLElement): Writing {
  let cells = blankSheet().cells;
  let steps: readonly Step[] = [];
  let vals: Record<string, string> = {};
  let sel: string | null = null;
  let ringOverlay = newRing();

  function newRing() {
    return createRingOverlay(root, id => vals[id] != null);
  }

  const stepCol = (id: string) => steps.find(s => s.cells.some(c => c.id == id))?.col;

  function ring(col: Col | null = null): void {
    ringOverlay.around(col);
  }

  return {
    get vals() {
      return vals;
    },
    get sel() {
      return sel;
    },

    begin(sheet, taught) {
      cells = sheet.cells;
      steps = taught;
      vals = {};
      sel = null;
      ringOverlay = newRing();
    },
    redraw: () => ringOverlay.redraw(),

    set(id, v) {
      vals[id] = String(v);
      cells[id].textContent = String(v);
      retrigger(cells[id], 'new');
      ringOverlay.redraw();
    },

    clear(id) {
      delete vals[id];
      cells[id].textContent = '';
      cells[id].classList.remove('new');
      ringOverlay.redraw();
    },

    // the ring follows the selected box: it goes around what that box's step works on
    select(id) {
      if (sel != null) cells[sel]?.classList.remove('sel');
      sel = id;
      if (id != null) cells[id]?.classList.add('sel');
      ring(id == null ? null : stepCol(id));
    },

    ring,

    focus(col) {
      root.classList.toggle('focus', col != null);
      root
        .querySelectorAll<HTMLElement>('[data-col]')
        .forEach(box => box.classList.toggle('hi', belongsTo(box, col)));
    },

    flag(ids, cls, stagger = 0) {
      ids.forEach((id, i) => {
        cells[id].classList.remove('new');
        cells[id].style.animationDelay = i * stagger + 'ms';
        retrigger(cells[id], cls);
      });
    },

    unflag(ids, cls) {
      ids.forEach(id => cells[id].classList.remove(cls));
    },

    neighbor: dir => (sel ? nearest(cells, sel, dir) : null),
  };
}
