// The ring on a sheet: a loop around the ringed boxes of the column being worked on.
import type { Col } from '../../math/types.ts';
import { retrigger, svgEl } from '../dom.ts';
import { ringPath } from '../ring.ts';
import type { RingPoint } from '../ring.ts';
import { belongsTo, standsIn } from './columns.ts';

export interface RingOverlay {
  // Rings a column, or nothing; a column other than the last is drawn as new.
  around(col: Col | null): void;
  // The ring as it should stand now: after a box was written or cleared, or the sheet changed size.
  redraw(): void;
}

// in boxes of the sheet
const RADIUS = 0.38;
const STROKE = 0.06;
const MIN_STROKE = 2.5;

// `written` says whether a box the player fills has something in it.
export function createRingOverlay(root: HTMLElement, written: (id: string) => boolean): RingOverlay {
  let col: Col | null = null;
  let drawn: { svg: SVGElement; path: SVGElement } | null = null;

  // The ringed boxes of a column, and those that belong to every column. An empty carry box is left out,
  // and with no box of the column itself there is nothing to ring.
  function ringed(of: Col): HTMLElement[] {
    const boxes = [...root.querySelectorAll<HTMLElement>('[data-ring]')].filter(
      box => belongsTo(box, of) && (!box.dataset.id || written(box.dataset.id)),
    );
    return boxes.some(box => standsIn(box, of)) ? boxes : [];
  }

  // the middle of a box, measured from the corner of the sheet
  function middle(box: HTMLElement): RingPoint {
    let x = 0;
    let y = 0;
    for (let n: Element | null = box; n instanceof HTMLElement && n != root; n = n.offsetParent) {
      x += n.offsetLeft;
      y += n.offsetTop;
    }
    return { x: x + box.offsetWidth / 2, y: y + box.offsetHeight / 2 };
  }

  function overlay() {
    if (!drawn) {
      const svg = svgEl('svg', { class: 'ring', preserveAspectRatio: 'none' });
      const path = svg.appendChild(svgEl('path', { pathLength: 1 }));
      drawn = { svg, path };
    }
    return drawn;
  }

  // The loop runs through the middle of each cell, in the order they stand. It is measured in the sheet's own
  // boxes so that it keeps its place while the wall is scaled by the camera.
  function draw(fresh = false): void {
    const boxes = col == null ? [] : ringed(col);
    if (!boxes.length) {
      drawn?.svg.remove();
      return;
    }

    const { svg, path } = overlay();
    const u = parseFloat(getComputedStyle(root).getPropertyValue('--u'));

    svg.setAttribute('viewBox', `0 0 ${root.clientWidth} ${root.clientHeight}`);
    path.setAttribute('d', ringPath(boxes.map(middle), u * RADIUS));
    path.setAttribute('stroke-width', String(Math.max(MIN_STROKE, u * STROKE)));

    if (!svg.isConnected) root.append(svg);
    if (fresh) retrigger(path, 'new');
  }

  return {
    around(next) {
      const fresh = next !== col;
      col = next;
      draw(fresh);
    },
    redraw: () => draw(),
  };
}
