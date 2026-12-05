// The light map: the dark of the hall, and every light in it added on top. The scene is multiplied by it, so what no
// light reaches stays the colour of the night. It is drawn at half size; nothing in it is sharp.
import type { Ctx, LightStop, Spot } from '../types.ts';
import { context2d, halo, rgb } from '../brush.ts';
import { doorway, holders, inBays, said, tabletOf, upright, type Corridor, type Frame } from './corridor.ts';
import { CEIL, EYE, FLOOR, WALLX } from './measures.ts';
import { gapOf, isSheer, OBSTACLES, sealOf } from './obstacles/index.ts';
import { reach } from './torch.ts';

export interface LightMap {
  canvas: HTMLCanvasElement;
  spot: Spot;
  resize(w: number, h: number): void;
  paint(corridor: Corridor, frame: Frame): void;
}

const SCALE = 0.5;
const BEYOND = 3000; // further up or down than any light reaches

/** The upper or lower edge of the lit part of the passage: its height at x. */
type Edge = (x: number) => number;

const turquoise = (a: number): LightStop[] => [
  [0, `rgba(80,225,205,${a})`],
  [1, 'rgba(20,90,90,0)'],
];
const TORCHLIGHT: LightStop[] = [
  [0, 'rgba(255,240,208,1)'],
  [0.14, 'rgba(255,210,146,.94)'],
  [0.4, 'rgba(232,142,70,.5)'],
  [0.72, 'rgba(170,80,30,.16)'],
  [1, 'rgba(120,40,10,0)'],
];
const WALL_TORCH: LightStop[] = [
  [0, 'rgba(255,232,190,.95)'],
  [0.4, 'rgba(232,142,70,.5)'],
  [1, 'rgba(120,60,10,0)'],
];

export function createLightMap(): LightMap {
  const canvas = document.createElement('canvas');
  const c = context2d(canvas);

  const spot: Spot = (x, y, r, stops) => {
    if (r > 1) halo(c, x, y, r, stops);
  };

  function paint(corridor: Corridor, frame: Frame) {
    const { hall, gate, fx, beam } = corridor;
    const { t, kit, k, ox, oy } = frame;

    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'source-over';
    c.fillStyle = rgb(hall.night);
    c.fillRect(0, 0, canvas.width, canvas.height);

    c.setTransform(SCALE * k, 0, 0, SCALE * k, SCALE * ox, SCALE * oy);
    c.globalCompositeOperation = 'lighter';
    spot(-300, -20, 520, [
      [0, 'rgba(110,140,255,.5)'],
      [1, 'rgba(40,60,160,0)'],
    ]);
    torchlight(c, spot, corridor, frame);

    const pulse = 0.7 + 0.3 * Math.sin(t * 2.4);
    inBays(c, corridor, frame, bay => hall.light(c, bay, kit));
    for (const d of corridor.doors) OBSTACLES[d.kind].light?.(c, d, spot);

    blockLights(spot, corridor, t, pulse);

    spot(gate.x, gate.depth, 240, turquoise(0.6 * gate.ink));
    spot(WALLX + EYE[0], EYE[1], 190, turquoise(0.6 * fx.scribe * fx.trace * pulse));
    spot(beam.x, beam.y, 110, [
      [0, `rgba(255,215,130,${0.7 * beam.a})`],
      [1, 'rgba(160,90,20,0)'],
    ]);
    spot(WALLX, 0, 330, [
      [0, `rgba(255,226,170,${0.55 * fx.wall})`],
      [1, 'rgba(120,70,20,0)'],
    ]);
    spot(gate.x + 350, gate.depth - 40, 640, [
      [0, `rgba(255,232,170,${fx.beyond})`],
      [0.5, `rgba(240,170,80,${0.5 * fx.beyond})`],
      [1, 'rgba(120,60,10,0)'],
    ]);
    summitLight(spot, corridor);
  }

  return {
    canvas,
    spot,
    paint,
    resize(w, h) {
      canvas.width = Math.ceil(w * SCALE);
      canvas.height = Math.ceil(h * SCALE);
    },
  };
}

// Torchlight stops at a closed door and slips in under one that is lifting: beyond a block the light keeps between the
// rays through the edges of its opening. Bars let it all through.
function torchlight(c: Ctx, spot: Spot, corridor: Corridor, { t, torches }: Frame) {
  const { torch } = corridor;
  const ty = torch.y - 18;

  let from = -1e4;
  let lo: Edge = () => -BEYOND;
  let hi: Edge = () => BEYOND;
  let open = true;
  const lightTo = (to: number) => {
    c.moveTo(from, lo(from));
    c.lineTo(to, lo(to));
    c.lineTo(to, hi(to));
    c.lineTo(from, hi(from));
    c.closePath();
  };

  c.save();
  c.beginPath();
  for (const b of upright(corridor)) {
    if (b.x < torch.x || isSheer(b)) continue;

    const left = b.x - b.w / 2;
    const [top, bottom] = gapOf(b).map(y => y + b.depth);
    lightTo(left);
    c.rect(left, -BEYOND, b.w, 2 * BEYOND);
    if (bottom - top < 3) {
      open = false;
      break;
    }

    const rayThrough =
      (y: number): Edge =>
      x =>
        ty + ((y - ty) * (x - torch.x)) / (left - torch.x);
    const [above, below] = [lo, hi];
    const [upper, lower] = [rayThrough(top), rayThrough(bottom)];
    if (top > CEIL + b.depth + 1) lo = x => Math.max(above(x), upper(x));
    if (bottom < FLOOR + b.depth - 1) hi = x => Math.min(below(x), lower(x));
    from = left;
  }
  if (open) lightTo(1e4);
  c.clip();

  spot(torch.x, ty, reach(torch, torches, t), TORCHLIGHT);
  c.restore();
}

// the marks of the blocks, sealed and won, their tablets, and a dark chamber's wall torches
function blockLights(spot: Spot, corridor: Corridor, t: number, pulse: number) {
  for (const d of upright(corridor)) {
    const y = sealOf(d) + d.depth;
    spot(d.x, y, 120, turquoise(0.55 * d.seal * pulse));
    spot(d.x, y, 170, [
      [0, `rgba(255,205,110,${0.8 * d.gold})`],
      [1, 'rgba(160,90,20,0)'],
    ]);
  }
  for (const d of said(corridor)) spot(...tabletOf(d), 120, turquoise(0.45 * d.seal * pulse));
  for (const { x, y, block } of holders(corridor)) {
    spot(x, y - 70, 380 * block.fire * (1 + 0.04 * Math.sin(t * 9 + x)), WALL_TORCH);
  }
}

// the light on the stairs is that of the hall above
function summitLight(spot: Spot, corridor: Corridor) {
  const [x, y] = doorway(corridor);
  const glow = corridor.above.glow.join(',');
  const { summit } = corridor.fx;

  spot(x, y, 1500, [
    [0, `rgba(${glow},${0.42 * summit})`],
    [1, `rgba(${glow},0)`],
  ]);
  spot(x, y, 620, [
    [0, `rgba(255,252,240,${summit})`],
    [0.4, `rgba(${glow},${0.7 * summit})`],
    [1, `rgba(${glow},0)`],
  ]);
}
