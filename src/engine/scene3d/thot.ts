// Thot's wall: the carved panel, and the light that runs along the carving.
import type * as THREE from 'three';
import type { Ctx } from '../types.ts';
import { context2d } from '../brush.ts';
import { clamp } from '../clock.ts';
import { ibis, ibisEye } from '../scene/carvings.ts';
import { EYE, WALLX } from '../scene/measures.ts';
import { TURQUOISE } from './colours.ts';
import { plain } from './masonry.ts';
import { DEPTH, pulse } from './measures.ts';
import { mark, type Site } from './site.ts';
import { T } from './three.ts';

const PANEL = { w: 400, h: 192 };
const PIXELS = 2; // canvas pixels to the unit

interface Panel {
  texture: THREE.CanvasTexture;
  paint(): void;
}

// a canvas the size of the panel, drawn on in the flat scene's own coordinates
function panel(draw: (p: Ctx) => void): Panel {
  const canvas = document.createElement('canvas');
  canvas.width = PANEL.w * PIXELS;
  canvas.height = PANEL.h * PIXELS;
  const p = context2d(canvas);
  const texture = new T.CanvasTexture(canvas);
  texture.encoding = T.sRGBEncoding;

  return {
    texture,
    paint() {
      p.setTransform(1, 0, 0, 1, 0, 0);
      p.clearRect(0, 0, canvas.width, canvas.height);
      p.setTransform(PIXELS, 0, 0, PIXELS, -(WALLX - PANEL.w / 2) * PIXELS, (PANEL.h / 2) * PIXELS);
      p.lineCap = 'round';
      p.lineJoin = 'round';
      draw(p);
      texture.needsUpdate = true;
    },
  };
}

export function carveThot(site: Site): void {
  const { world, play, flat, lamp, hot } = site;

  const carved = panel(p => {
    p.fillStyle = '#dbc9a3';
    p.fillRect(WALLX - 200, -96, 400, 192);

    p.strokeStyle = 'rgba(70,50,28,.55)';
    p.lineWidth = 2;
    p.strokeRect(WALLX - 192, -88, 384, 176);
    p.lineWidth = 1;
    p.strokeRect(WALLX - 186, -82, 372, 164);

    p.lineWidth = 2;
    p.strokeStyle = 'rgba(74,52,28,.7)';
    ibis(p, 1);
    ibisEye(p, 0);
  });
  carved.paint();
  flat(PANEL.w, PANEL.h, plain(0xffffff, carved.texture), WALLX, 0, -DEPTH + 2);

  const lit = panel(p => {
    p.strokeStyle = '#8ff3e4';
    p.shadowColor = '#5fe0cf';
    p.shadowBlur = 14;
    p.lineWidth = 2.4;
    ibis(p, play.fx.trace);
    if (play.fx.eye > 0) ibisEye(p, play.fx.eye);
  });
  const glow = mark(lit.texture, new T.Color(0xffffff).multiplyScalar(hot(1.8)), 1);
  glow.scale.set(PANEL.w, PANEL.h, 1);
  glow.position.set(WALLX, 0, -DEPTH + 3);
  world.add(glow);

  const eyeLamp = lamp(TURQUOISE, 520, WALLX + EYE[0], -EYE[1], -DEPTH + 70);
  const wallLamp = lamp(0xffdca0, 760, WALLX, 0, -DEPTH + 170);

  let traced = '';
  site.live.push(t => {
    const { fx } = play;
    const beat = pulse(t);

    // the lit lines are drawn again only when the carving has moved on
    const key = fx.trace.toFixed(3) + fx.eye.toFixed(2);
    if (key != traced) {
      traced = key;
      lit.paint();
    }

    glow.material.opacity = clamp(fx.scribe * (0.8 + 0.2 * beat));
    eyeLamp.intensity = 1.5 * fx.scribe * fx.trace * beat;
    wallLamp.intensity = 1.3 * fx.wall;
  });
}
