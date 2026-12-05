// What shines by itself, added over the lit scene: seals and signs, wall torches, Thot's carving and his beam, dust,
// embers and the torch.
import type { Ctx, LightStop, Point } from '../types.ts';
import { halo } from '../brush.ts';
import { clamp } from '../clock.ts';
import { numerals } from '../numerals.ts';
import { ibis, ibisEye, sealMark, sunDisc } from './carvings.ts';
import {
  holders,
  inBays,
  said,
  tabletOf,
  upright,
  type Beam,
  type Corridor,
  type Frame,
} from './corridor.ts';
import { flame } from './flame.ts';
import { BEAK, CEIL, EYE, FLOOR, WALLX } from './measures.ts';
import { OBSTACLES, sealOf } from './obstacles/index.ts';
import { traceInk } from './obstacles/gate.ts';
import { drawDust, drawEmbers } from './particles.ts';
import { reach } from './torch.ts';

const TURQUOISE = '#5fe0cf';
const GOLD = '#ffd27a';
const SPARK: LightStop[] = [
  [0, 'rgba(255,246,214,.9)'],
  [1, 'rgba(255,190,90,0)'],
];

/** Strokes what `carve` draws in a colour, with a blur of that colour around it; `a` is how strongly. */
type Lit = (col: string, a: number, blur: number, carve: () => void) => void;

/** Where an element of the page is in the world. */
export type Locate = (el: Element) => Point;

export function drawGlow(c: Ctx, corridor: Corridor, frame: Frame, locate: Locate): void {
  const { hall, torch } = corridor;
  const { t, kit, torches, dpr } = frame;
  const pulse = 0.65 + 0.35 * Math.sin(t * 2.4);

  const lit: Lit = (col, a, blur, carve) => {
    if (a < 0.01) return;
    c.save();
    c.globalAlpha = clamp(a);
    c.strokeStyle = col;
    c.shadowColor = col;
    c.shadowBlur = blur * dpr;
    carve();
    c.restore();
  };

  c.lineCap = 'round';
  c.lineJoin = 'round';
  seals(c, corridor, lit, pulse);
  tablets(c, corridor, lit, pulse);
  for (const { x, y, block } of holders(corridor)) {
    if (block.fire > 0.01) flame(c, x, y - 62, 0.75 * Math.sqrt(block.fire), 0, t + x);
  }
  inBays(c, corridor, frame, bay => hall.glint(c, bay, kit));
  for (const d of corridor.doors) OBSTACLES[d.kind].glow?.(c, d);
  summit(c, corridor, lit);
  scribe(c, corridor, lit, pulse);
  drawBeam(c, corridor.beam, locate, t, dpr);

  // dust in the light
  const lightRadius = reach(torch, torches, t);
  const shut = upright(corridor).find(b => b.x > torch.x && b.o < 0.5);
  drawDust(c, corridor.dust, corridor, torch, lightRadius, shut ? shut.x : 1e5, t);
  drawEmbers(c, corridor.embers);

  const size = (0.55 + 0.45 * Math.sqrt(torch.lit)) * (0.8 + 0.07 * torches);
  flame(c, torch.x, torch.y, size, clamp(-torch.vx / 260, -1, 1), t);
}

// each block's mark, and the key's ink running round the frames of the gate
function seals(c: Ctx, corridor: Corridor, lit: Lit, pulse: number) {
  for (const d of upright(corridor)) {
    c.save();
    c.translate(0, d.depth);
    c.beginPath();
    c.rect(d.x - d.w / 2 - 30, CEIL, d.w + 60, 300);
    c.clip();

    const r = d.w * 0.32;
    const y = sealOf(d);
    const mark = () => sealMark(c, d, d.x, y, r);
    c.lineWidth = 2.4;
    lit(TURQUOISE, d.seal * pulse, 18, mark);
    lit(GOLD, d.gold, 22, mark);

    c.translate(0, -d.o * 300);
    if (d.kind === 'gate' && d.ink > 0) {
      c.lineWidth = 2;
      lit(TURQUOISE, 1, 16, () => traceInk(c, d));
    }
    c.restore();
  }
}

// what an obstacle's signs say
function tablets(c: Ctx, corridor: Corridor, lit: Lit, pulse: number) {
  for (const d of said(corridor)) {
    const write = () => numerals(c, d.numbers, 104, 74);
    c.save();
    c.translate(...tabletOf(d));
    lit(TURQUOISE, d.seal * pulse, 5, write);
    lit(GOLD, d.gold, 5, write);
    c.restore();
  }
}

// the winged sun and the doorway under it, as the light of the next floor reaches them
function summit(c: Ctx, { gate, flight, fx }: Corridor, lit: Lit) {
  const landing = FLOOR - flight.up;

  c.save();
  c.translate(0, gate.depth);
  c.lineWidth = 2.2;
  lit(GOLD, fx.summit, 20, () => {
    sunDisc(c, flight.door.x, landing - 257, 7);
    c.strokeRect(flight.door.x - 56, landing - 224, 112, 224);
  });
  c.restore();
}

// Thot: light runs along the carving with a spark at each tip, then the eye opens
function scribe(c: Ctx, { fx }: Corridor, lit: Lit, pulse: number) {
  let tips: Point[] = [];
  c.lineWidth = 2;
  lit('#7ff0e0', fx.scribe * (0.8 + 0.2 * pulse), 16, () => {
    tips = ibis(c, fx.trace);
    if (fx.eye > 0) ibisEye(c, fx.eye);
  });

  for (const [x, y] of tips) {
    halo(c, WALLX + x, y, 9, [
      [0, 'rgba(255,255,255,.95)'],
      [1, 'rgba(95,224,207,0)'],
    ]);
  }
  if (fx.eye > 0.3) {
    c.fillStyle = `rgba(190,255,245,${fx.eye * fx.scribe})`;
    c.beginPath();
    c.arc(WALLX + EYE[0], EYE[1], 2.2 * fx.eye, 0, 6.3);
    c.fill();
  }
}

// the beam from the beak tip that writes each digit
function drawBeam(c: Ctx, beam: Beam, locate: Locate, t: number, dpr: number) {
  if (!(beam.a > 0.01 && beam.el)) return;
  const [ox, oy] = [WALLX + BEAK[0], BEAK[1]];
  [beam.x, beam.y] = locate(beam.el);

  c.save();
  c.globalAlpha = beam.a * (0.82 + 0.18 * Math.sin(t * 43));
  c.beginPath();
  c.moveTo(ox, oy);
  c.lineTo(beam.x, beam.y);

  c.strokeStyle = 'rgba(120,240,225,.3)';
  c.lineWidth = 8;
  c.stroke();
  c.strokeStyle = '#fff7dc';
  c.shadowColor = GOLD;
  c.shadowBlur = 14 * dpr;
  c.lineWidth = 1.6;
  c.stroke();

  halo(c, beam.x, beam.y, 24, SPARK);
  halo(c, ox, oy, 12, SPARK);
  c.restore();
}
