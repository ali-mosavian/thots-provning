// An obstacle's face, 380 by 300 units: a tablet of signs under its own mark.
import type * as THREE from 'three';
import type { Ctx } from '../types.ts';
import { rgb } from '../brush.ts';
import { numerals } from '../numerals.ts';
import { glyph, sealMark } from '../scene/carvings.ts';
import { hash } from '../scene/math.ts';
import { painted, sheet } from './sheets.ts';

export const FACE = { w: 380, h: 300 };
const PIXELS = 2; // sheet pixels to the unit

/**
 * `lit` draws only the lines, in white, for their glow. Given numbers, the tablet says them in Egyptian
 * numerals; without, its signs mean nothing.
 */
function drawFace(g: Ctx, n: number, lit: boolean, numbers: readonly number[] | null) {
  g.scale(PIXELS, PIXELS);
  g.translate(FACE.w / 2, FACE.h / 2);
  g.lineCap = 'round';
  g.lineJoin = 'round';

  // cut lines catch the light on one edge: each is drawn pale, a little aside, and then dark
  const carve = (lines: (aside: number) => void) => {
    if (lit) {
      g.strokeStyle = '#fff';
      g.shadowColor = '#fff';
      g.shadowBlur = 10;
      lines(0);
    } else {
      g.strokeStyle = 'rgba(255,236,200,.28)';
      lines(0.9);
      g.strokeStyle = 'rgba(48,32,16,.8)';
      lines(0);
    }
  };

  if (!lit) {
    g.fillStyle = '#7d6a4c';
    g.fillRect(-190, -150, 380, 300);
    for (let j = 0; j < 3; j++) {
      for (let i = 0; i < 2; i++) {
        g.fillStyle = rgb([176, 152, 112], 0.9 + 0.2 * hash(i + n, j + 30));
        g.fillRect(-190 + i * 190 + 1.5, -150 + j * 100 + 1.5, 187, 97);
      }
    }
    g.fillStyle = '#c3ad84';
    g.fillRect(-92, -78, 184, 196);
  }

  carve(o => {
    g.lineWidth = 2.4;
    g.strokeRect(-92 + o, -78 + o, 184, 196);
    g.lineWidth = 1.2;
    g.strokeRect(-85 + o, -71 + o, 170, 182);

    g.save();
    g.translate(o, 20 + o);
    const told = !!numbers && numerals(g, numbers, 150, 164);
    g.restore();

    g.lineWidth = 2.4;
    if (!told) {
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 4; col++) {
          const sign = (hash(n * 7 + col, row + 20) * 8) | 0;
          glyph(g, sign, -60 + col * 40 + o, -44 + row * 42 + o, 12);
        }
      }
    }
    sealMark(g, { n }, o, -112 + o, 20);
  });
}

/** The face every obstacle marked `n` shares while its numbers are not known. */
export const faceSheet = (n: number, lit = false): THREE.Texture =>
  sheet(`door${n}${lit ? 'lit' : ''}`, FACE.w * PIXELS, FACE.h * PIXELS, g => drawFace(g, n, lit, null));

/** A face that says its numbers, drawn for one obstacle alone. */
export const toldFace = (n: number, lit: boolean, numbers: readonly number[]): THREE.CanvasTexture =>
  painted(FACE.w * PIXELS, FACE.h * PIXELS, g => drawFace(g, n, lit, numbers));
