// The pass the light map is multiplied over: everything that is only seen by the light that falls on it.
import type { Ctx } from '../types.ts';
import { box } from '../brush.ts';
import { numerals } from '../numerals.ts';
import { holders, level, said, tabletOf, type Corridor, type Frame } from './corridor.ts';
import { drawPassage } from './passage.ts';
import { drawGrit } from './particles.ts';
import { drawShaft } from './shaft.ts';

export function drawWorld(c: Ctx, corridor: Corridor, { x0, x1, y0, y1, t, kit }: Frame): void {
  box(c, corridor.hall.rock, x0, y0, x1 - x0, y1 - y0);
  level(c, corridor.stretches, x0, x1, (from, to, depth) =>
    drawPassage(c, corridor, kit, from, to, y0 - depth, y1 - depth, t),
  );
  for (const s of corridor.shafts) drawShaft(c, corridor, s, t);

  tablets(c, corridor);
  torchHolders(c, corridor);
  drawGrit(c, corridor.grit);
}

// what an obstacle's signs say is carved in a tablet beside it
function tablets(c: Ctx, corridor: Corridor) {
  for (const d of said(corridor)) {
    const [x, y] = tabletOf(d);
    box(c, '#dbc9a3', x - 65, y - 50, 130, 100);
    c.strokeStyle = 'rgba(70,50,28,.55)';
    c.lineWidth = 2;
    c.strokeRect(x - 59, y - 44, 118, 88);

    c.save();
    c.translate(x, y);
    c.strokeStyle = 'rgba(48,32,16,.8)';
    numerals(c, d.numbers, 104, 74);
    c.restore();
  }
}

// in a dark chamber a torch holder hangs before each block
function torchHolders(c: Ctx, corridor: Corridor) {
  c.fillStyle = '#33271a';
  for (const { x, y } of holders(corridor)) {
    c.beginPath();
    c.moveTo(x - 9, y - 62);
    c.lineTo(x + 9, y - 62);
    c.lineTo(x + 4, y - 46);
    c.lineTo(x - 4, y - 46);
    c.fill();
    c.fillRect(x - 2, y - 46, 4, 12);
  }
}
