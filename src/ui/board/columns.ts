import type { Col } from '../../math/types.ts';

export const standsIn = (box: HTMLElement, col?: Col | null): boolean =>
  col != null && box.dataset.col == String(col);

// A box belongs to the column it stands in; one marked '*' belongs to every column.
export const belongsTo = (box: HTMLElement, col?: Col | null): boolean =>
  standsIn(box, col) || box.dataset.col == '*';
