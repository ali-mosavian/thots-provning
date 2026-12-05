// A board draws any problem layout and remembers what has been written on it.
// Two skins share it: the stone tablet ('slab', cells are buttons) and Thot's wall ('wall').
import type { Problem } from '../math/types.ts';
import { fitSheet } from './board/fit.ts';
import { blankSheet, renderSheet } from './board/render.ts';
import { createWriting } from './board/writing.ts';
import type { Board, Skin } from './types.ts';

export function createBoard(root: HTMLElement, skin: Skin): Board {
  let problem: Problem | null = null;
  let sheet = blankSheet();
  const writing = createWriting(root);

  return {
    el: root,
    get problem() {
      return problem;
    },
    get vals() {
      return writing.vals;
    },
    get sel() {
      return writing.sel;
    },
    cell: id => sheet.cells[id],
    shown: () => sheet.shown,
    rules: () => sheet.rules,

    show(p) {
      problem = p;
      sheet = renderSheet(root, p, skin);
      writing.begin(sheet, p.steps);
    },

    fit(unit, maxW, maxH) {
      const factor = fitSheet(root, unit, maxW, maxH);
      writing.redraw();
      return factor;
    },

    set: writing.set,
    clear: writing.clear,
    select: writing.select,
    ring: writing.ring,
    focus: writing.focus,
    flag: writing.flag,
    unflag: writing.unflag,
    neighbor: writing.neighbor,
  };
}
