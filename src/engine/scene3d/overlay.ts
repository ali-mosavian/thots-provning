// Beam, rewards and the veil are drawn flat, over the world.
import type { Flight, LightStop, SceneFx } from '../types.ts';
import { context2d, halo } from '../brush.ts';
import { clamp } from '../clock.ts';
import { BEAK, WALLX } from '../scene/measures.ts';
import { drawMotes, type Particles } from '../scene/particles.ts';
import type { Eyes } from './eyes.ts';
import { DEPTH, HALF } from './measures.ts';
import type { Port } from './renderer.ts';

/** Thot's light from the beak tip to the cell being written. a: how bright. el: the cell. */
export interface Beam {
  a: number;
  el: Element | null;
}

/** What of a hall is drawn flat. */
export interface Flat {
  beam: Beam;
  motes: Particles['motes'];
  fx: SceneFx;
  flight: Flight;
}

export interface Overlay {
  resize(): void;
  draw(t: number, hall: Flat): void;
}

const SPARK: LightStop[] = [
  [0, 'rgba(255,246,214,.9)'],
  [1, 'rgba(255,190,90,0)'],
];
const DAY = [255, 243, 214];
const NIGHT = [6, 5, 10];

export function createOverlay(
  stage: HTMLElement,
  canvas: HTMLCanvasElement,
  port: Port,
  screen: Eyes['screen'],
): Overlay {
  const over = document.createElement('canvas');
  const g = context2d(over);
  over.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  canvas.after(over);

  // the beam from the beak tip that writes each digit
  function drawBeam({ a, el }: Beam, t: number) {
    if (!(a > 0.01 && el)) return;

    const r = el.getBoundingClientRect();
    const o = stage.getBoundingClientRect();
    const [ox, oy] = screen(WALLX + BEAK[0], BEAK[1], -DEPTH + 3);
    const x = r.left - o.left + r.width / 2;
    const y = r.top - o.top + r.height / 2;

    g.save();
    g.globalAlpha = a * (0.82 + 0.18 * Math.sin(t * 43));
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(ox, oy);
    g.lineTo(x, y);

    g.strokeStyle = 'rgba(120,240,225,.3)';
    g.lineWidth = 9;
    g.stroke();
    g.strokeStyle = '#fff7dc';
    g.shadowColor = '#ffd27a';
    g.shadowBlur = 14;
    g.lineWidth = 1.8;
    g.stroke();

    halo(g, x, y, 26, SPARK);
    halo(g, ox, oy, 13, SPARK);
    g.restore();
  }

  // the light of the next floor floods the view from its doorway, then turns to night
  function drawVeil(fx: SceneFx, flight: Flight) {
    if (!(fx.veil > 0.001)) return;

    const [x, y] = screen(flight.door.x + 120, HALF - flight.up - 120);
    const colour = DAY.map((v, i) => (v + (NIGHT[i] - v) * fx.dusk) | 0).join(',');
    const flood = g.createRadialGradient(x, y, 0, x, y, Math.hypot(port.W, port.H) * (0.12 + fx.veil));
    flood.addColorStop(0, `rgba(${colour},${clamp(fx.veil * 1.6)})`);
    flood.addColorStop(1, `rgba(${colour},${fx.veil * fx.veil})`);
    g.fillStyle = flood;
    g.fillRect(0, 0, port.W, port.H);
  }

  return {
    resize() {
      over.width = Math.round(port.W * port.DPR);
      over.height = Math.round(port.H * port.DPR);
    },

    draw(t, { beam, motes, fx, flight }) {
      g.setTransform(port.DPR, 0, 0, port.DPR, 0, 0);
      g.clearRect(0, 0, port.W, port.H);

      g.globalCompositeOperation = 'lighter';
      drawBeam(beam, t);
      drawMotes(g, motes);

      g.globalCompositeOperation = 'source-over';
      drawVeil(fx, flight);
    },
  };
}
