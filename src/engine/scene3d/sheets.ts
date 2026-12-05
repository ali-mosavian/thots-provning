// Textures are drawn once with the flat scene's own carvings.
import type * as THREE from 'three';
import type { Ctx } from '../types.ts';
import { context2d } from '../brush.ts';
import { sunDisc } from '../scene/carvings.ts';
import { T } from './three.ts';

const sheets = new Map<string, THREE.Texture>();

function kept(key: string, make: () => THREE.Texture): THREE.Texture {
  const found = sheets.get(key);
  if (found) return found;

  const made = make();
  sheets.set(key, made);
  return made;
}

/** A texture of its own, not kept: whoever asks for it disposes of it. */
export function painted(w: number, h: number, draw: (g: Ctx) => void): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(context2d(canvas));

  const t = new T.CanvasTexture(canvas);
  t.encoding = T.sRGBEncoding;
  t.wrapS = T.RepeatWrapping;
  t.wrapT = T.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

export const sheet = (name: string, w: number, h: number, draw: (g: Ctx) => void): THREE.Texture =>
  kept(name, () => painted(w, h, draw));

// a copy of a sheet showing the part from (u, v) that is (ru, rv) large; kept, since every copy is its own
// image on the graphics card
export const part = (t: THREE.Texture, u: number, v: number, ru: number, rv: number): THREE.Texture =>
  kept([t.uuid, u, v, ru, rv].join(), () => {
    const copy = t.clone();
    copy.offset.set(u, v);
    copy.repeat.set(ru, rv);
    copy.needsUpdate = true;
    return copy;
  });

// a round glow fading from its middle, on a square sheet
function radial(g: Ctx, size: number, stops: readonly (readonly [number, string])[]) {
  const half = size / 2;
  const fade = g.createRadialGradient(half, half, 0, half, half, half);
  for (const [offset, colour] of stops) fade.addColorStop(offset, colour);
  g.fillStyle = fade;
  g.fillRect(0, 0, size, size);
}

// the dark that gathers where two surfaces meet
export const shadeSheet = () =>
  sheet('shade', 4, 64, g => {
    const fade = g.createLinearGradient(0, 64, 0, 0);
    fade.addColorStop(0, 'rgba(0,0,0,.7)');
    fade.addColorStop(0.4, 'rgba(0,0,0,.25)');
    fade.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = fade;
    g.fillRect(0, 0, 4, 64);
  });

export const glowSheet = () =>
  sheet('glow', 128, 128, g =>
    radial(g, 128, [
      [0, 'rgba(255,246,214,.95)'],
      [0.2, 'rgba(255,190,90,.6)'],
      [1, 'rgba(255,96,24,0)'],
    ]),
  );

export const moteSheet = () =>
  sheet('mote', 32, 32, g =>
    radial(g, 32, [
      [0, 'rgba(255,255,255,.9)'],
      [1, 'rgba(255,255,255,0)'],
    ]),
  );

// a mark in white lines around the middle of its sheet, `r` pixels to the unit
const markSheet = (name: string, r: number, draw: (g: Ctx) => void) =>
  sheet(name, 256, 256, g => {
    g.translate(128, 128);
    g.scale(r, r);
    g.strokeStyle = '#fff';
    g.lineCap = 'round';
    g.lineJoin = 'round';
    draw(g);
  });

const SUN_SCALE = 2.3;
export const SUN_SIZE = 256 / SUN_SCALE; // the units the sun's sheet covers

export const sunSheet = () =>
  markSheet('sun', SUN_SCALE, g => {
    g.lineWidth = 2.2;
    sunDisc(g, 0, 0, 7);
  });
