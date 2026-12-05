import type { Direction } from '../../engine/types.ts';

const HEADING: Record<Direction, readonly [dx: number, dy: number]> = {
  left: [-1, 0],
  right: [1, 0],
  up: [0, -1],
  down: [0, 1],
};

const MIN_AHEAD = 4; // px a box must lie in the direction to count
const SIDEWAYS_COST = 3; // a box off to the side is that many times further away

// The nearest box in a direction, by where the boxes are on screen, so it works for every layout.
export function nearest(cells: Record<string, HTMLElement>, from: string, dir: Direction): string | null {
  const a = cells[from].getBoundingClientRect();
  const [dx, dy] = HEADING[dir];

  let best: string | null = null;
  let score = Infinity;
  for (const id in cells) {
    const r = cells[id].getBoundingClientRect();
    const x = r.left + r.width / 2 - a.left - a.width / 2;
    const y = r.top + r.height / 2 - a.top - a.height / 2;
    const along = x * dx + y * dy;
    const across = Math.abs(x * dy) + Math.abs(y * dx);

    if (along > MIN_AHEAD && along + SIDEWAYS_COST * across < score) {
      score = along + SIDEWAYS_COST * across;
      best = id;
    }
  }
  return best;
}
