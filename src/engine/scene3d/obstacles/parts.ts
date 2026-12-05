// What the kinds of obstacle are put together from. Each carries a face of signs, alight while sealed
// and while read.
import type * as THREE from 'three';
import type { Block } from '../../types.ts';
import { clamp } from '../../clock.ts';
import { rnd } from '../../scene/math.ts';
import { inkOf, numbersOf } from '../blocks.ts';
import { GOLD, TURQUOISE } from '../colours.ts';
import { FACE, faceSheet, toldFace } from '../face.ts';
import { laid } from '../masonry.ts';
import { DEPTH, HALF, MIDDLE, ROOF, TALL, pulse } from '../measures.ts';
import { part } from '../sheets.ts';
import { across } from '../site.ts';
import { T } from '../three.ts';
import type { Piece, Works } from './types.ts';

/** What moves as one, standing at x. */
export function group({ world }: Works, x: number, y = 0): THREE.Group {
  const grp = new T.Group();
  grp.position.set(x, y, 0);
  world.add(grp);
  return grp;
}

/** A mesh in a group, its stone laid by where it stands in the world while shut. */
export function solid<G extends THREE.BufferGeometry, M extends THREE.Material>(
  parent: THREE.Object3D,
  geo: G,
  mat: M,
  x: number,
  y: number,
  z: number,
): THREE.Mesh<G, M> {
  const m = new T.Mesh(laid(geo, mat, x + parent.position.x, y, z), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

/** The signs of block d on a face w by h that looks back at the player, showing `piece` of the face sheet. */
export function signs(
  works: Works,
  grp: THREE.Group,
  d: Block,
  w: number,
  h: number,
  x: number,
  y: number,
  piece: Piece,
): void {
  const { play, own, hot } = works;
  const n = d.n ?? 0;
  const [left, top, right, bottom] = piece;
  const crop = [
    left / FACE.w,
    1 - bottom / FACE.h,
    (right - left) / FACE.w,
    (bottom - top) / FACE.h,
  ] as const;
  const cut = (t: THREE.Texture) => part(t, ...crop);

  const layer = <M extends THREE.Material>(mat: M, out: number): M => {
    const m = across(new T.Mesh(new T.PlaneGeometry(w, h), mat));
    m.position.set(x - out, y, 0);
    m.receiveShadow = true;
    grp.add(m);
    return mat;
  };
  const glowing = (color: number) => {
    const glow = new T.MeshBasicMaterial({
      map: cut(faceSheet(n, true)),
      color: new T.Color(color).multiplyScalar(hot(2)),
      transparent: true,
      opacity: 0,
      blending: T.AdditiveBlending,
      depthWrite: false,
    });
    return layer(glow, 1.2);
  };

  const carving = cut(faceSheet(n));
  const carved = layer(
    new T.MeshStandardMaterial({ map: carving, bumpMap: carving, bumpScale: 2.4, roughness: 0.95 }),
    0.6,
  );
  const seal = glowing(TURQUOISE);
  const gold = glowing(GOLD);

  // once the obstacle's numbers are known its face is drawn again, saying them
  const told = (lit: boolean, numbers: readonly number[]) => {
    const t = toldFace(n, lit, numbers);
    t.offset.set(crop[0], crop[1]);
    t.repeat.set(crop[2], crop[3]);
    own.push(t);
    return t;
  };

  let read = 0;
  let said: number[] | null = null;
  works.live.push(t => {
    const numbers = numbersOf(d);
    if (numbers && numbers != said) {
      said = numbers;
      carved.map = carved.bumpMap = told(false, numbers);
      seal.map = gold.map = told(true, numbers);
    }

    read += (+(d === play.eyes.reading) - read) * 0.06;
    seal.opacity = clamp(Math.max(d.seal * pulse(t) * 0.5, read * 0.8, inkOf(d)));
    gold.opacity = clamp(d.gold);
  });
}

/** A wall across the hall with a doorway `ow` wide and `oh` high, trimmed with jambs and a lintel. */
export function partition({ box, mat }: Works, x: number, thick: number, ow: number, oh: number): void {
  for (const side of [-1, 1]) {
    box(thick, TALL, DEPTH - ow / 2, mat.walls, x, MIDDLE, (side * (DEPTH + ow / 2)) / 2, true);
    box(thick + 18, oh, 24, mat.frame, x, -HALF + oh / 2, side * (ow / 2 + 12), true);
  }
  box(thick, TALL - oh, ow, mat.walls, x, ROOF - (TALL - oh) / 2, 0, true);
  box(thick + 18, 28, ow + 48, mat.frame, x, -HALF + oh + 14, 0, true);
}

const moving = (d: Block) => d.o > 0.01 && d.o < 0.99;

/**
 * Opening slides the group out of the way: up into the wall above, or down with a negative `by`.
 * Stone on stone sheds dust: at the floor, and where a rising slab enters the wall.
 */
export function slides({ live, puff }: Works, grp: THREE.Group, d: Block, by: number): void {
  const y = grp.position.y;
  const rises = by > 0;
  const top = rises ? y + by / 2 : 0;
  const reach = rises ? 100 : 110;

  live.push(() => {
    grp.position.y = y + d.o * by;
    if (!moving(d)) return;

    for (let i = 0; i < 2; i++) {
      const above = rises && i > 0;
      puff(
        grp.position.x + rnd(-22, 22),
        above ? top : -HALF + 6,
        rnd(-reach, reach),
        rnd(-14, 14),
        above ? rnd(-50, 0) : rnd(10, 60),
        rnd(-14, 14),
      );
    }
  });
}
