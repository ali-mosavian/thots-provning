import type { Ctx } from '../types.ts';
import { box, rgb } from '../brush.ts';
import { sunDisc } from './carvings.ts';
import type { Corridor } from './corridor.ts';
import { courses } from './masonry.ts';
import { CEIL, FLOOR, LANDING, STEP } from './measures.ts';

/** One column of the climb: where it begins, how far up its floor is, and its width. */
type Column = (x: number, h: number, w: number) => void;

// Beyond the gate the passage climbs: steps under a stepped ceiling, a landing, and the doorway to the next floor.
export function drawStairs(
  c: Ctx,
  { hall, above, flight }: Corridor,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
): void {
  const { foot, head, up, door } = flight;
  if (x1 < foot) return;
  const xa = Math.max(x0, foot);

  const columns = (each: Column) => {
    for (let k = 0; k < STEP.n; k++) each(foot + k * STEP.w, (k + 1) * STEP.h, STEP.w + 0.5);
    each(head, up, LANDING);
  };
  const within = (outline: Column, paint: () => void) => {
    c.save();
    c.beginPath();
    columns(outline);
    c.clip();
    paint();
    c.restore();
  };

  box(c, hall.rock, foot, y0, x1 - foot, y1 - y0);

  // the back wall, then the body of the steps
  within(
    (x, h, w) => c.rect(x, CEIL - h, w, 300),
    () => {
      box(c, hall.mortar, xa, y0, x1 - xa, y1 - y0);
      courses(c, hall, xa, x1, Math.max(y0, CEIL - up), Math.min(y1, FLOOR));
    },
  );
  within(
    (x, h, w) => c.rect(x, FLOOR - h, w, h + 16),
    () => {
      box(c, '#33291f', xa, y0, x1 - xa, y1 - y0);
      courses(c, hall, xa, x1, Math.max(y0, FLOOR - up), Math.min(y1, FLOOR + 16), 0.55);
    },
  );

  // each tread and its riser, and the ceiling above it with its shadow
  columns((x, h, w) => {
    box(c, '#cdb68c', x, FLOOR - h, w, 5);
    box(c, '#7c6a4e', x, FLOOR - h + 5, w, 9);
    box(c, '#4f4032', x, CEIL - h - 14, w, 14);
    box(c, 'rgba(16,8,4,.32)', x, CEIL - h, w, 24);
  });

  doorwayAbove(c, door.x, FLOOR - up, rgb(above.glow));
}

// the doorway on the landing: the light of the hall above, jambs and lintel, and the winged sun over it
function doorwayAbove(c: Ctx, x: number, landing: number, light: string) {
  box(c, light, x - 56, landing - 224, 112, 224);

  c.fillStyle = '#8d7757';
  c.fillRect(x - 78, landing - 246, 22, 246);
  c.fillRect(x + 56, landing - 246, 22, 246);
  c.fillRect(x - 94, landing - 268, 188, 24);

  c.fillStyle = 'rgba(24,14,6,.4)';
  c.fillRect(x - 56, landing - 224, 7, 224);
  c.fillRect(x - 56, landing - 224, 112, 7);

  c.strokeStyle = 'rgba(62,44,24,.7)';
  c.lineWidth = 2;
  c.lineCap = 'round';
  sunDisc(c, x, landing - 257, 7);
}
