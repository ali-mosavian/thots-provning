// What every part of a hall is built with: the world it stands in, its stone, and how a thing is put there.
import type * as THREE from 'three';
import type { SceneFx, Torch } from '../types.ts';
import type { Gaze } from './eyes.ts';
import { laid, palette, type Palette } from './masonry.ts';
import { glowSheet, shadeSheet } from './sheets.ts';
import { T } from './three.ts';

/** The game's state, as the parts of a hall read it every frame. */
export interface Play {
  torch: Torch;
  fx: SceneFx;
  /** how many torches the player has left */
  torches: number;
  eyes: Gaze;
}

/** What follows the game's state: run every frame with the time and the seconds since the last. */
export type Live = (t: number, dt: number) => void;

export interface Site {
  world: THREE.Scene;
  play: Readonly<Play>;
  /** each part adds its own, in the order the parts are built */
  live: Live[];
  /** textures drawn for this hall alone */
  own: THREE.Texture[];
  mat: Palette;
  /** a narrow screen is a phone: no shadows, fewer lamps */
  wide: boolean;
  /** a dark chamber's wall torches wait to be lit */
  dark: boolean;
  /** how far above white a light source is drawn, where that can show */
  hot(v: number): number;

  /** A mesh in the world, its stone laid by where it stands. */
  put<G extends THREE.BufferGeometry, M extends THREE.Material>(
    geo: G,
    mat: M,
    x: number,
    y: number,
    z: number,
    cast?: boolean,
  ): THREE.Mesh<G, M>;
  box<M extends THREE.Material>(
    w: number,
    h: number,
    d: number,
    mat: M,
    x: number,
    y: number,
    z: number,
    cast?: boolean,
  ): THREE.Mesh<THREE.BoxGeometry, M>;
  /** An upright sheet facing across the hall, towards +z. */
  flat<M extends THREE.Material>(
    w: number,
    h: number,
    mat: M,
    x: number,
    y: number,
    z: number,
  ): THREE.Mesh<THREE.PlaneGeometry, M>;
  /** A lamp that is out until something lights it. */
  lamp(color: number, reach: number, x: number, y: number, z: number): THREE.PointLight;
  /** The dark that gathers where two surfaces meet, w long. */
  shade(w: number, x: number, y: number, z: number, rx: number, ry: number, rz: number): void;
  /** Frees what the hall holds on the graphics card. */
  dispose(): void;
}

/** Turns what faces across the hall to face back along it, at the player. */
export function across<O extends THREE.Object3D>(o: O): O {
  o.rotation.y = -Math.PI / 2;
  return o;
}

/** A square of light that adds to what is behind it; dark until its opacity is raised. */
export const mark = (map: THREE.Texture, color: THREE.Color, size: number) =>
  new T.Mesh(
    new T.PlaneGeometry(size, size),
    new T.MeshBasicMaterial({
      map,
      color,
      transparent: true,
      opacity: 0,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );

export function flame(size: number): THREE.Sprite {
  const glow = new T.SpriteMaterial({ map: glowSheet(), blending: T.AdditiveBlending, depthWrite: false });
  const s = new T.Sprite(glow);
  s.scale.set(size * 0.58, size, 1);
  return s;
}

// what of an object is held on the graphics card
type Drawn = THREE.Object3D & { geometry?: THREE.BufferGeometry; material?: THREE.Material };

const NIGHT = 0x030208;

export function createSite(
  play: Readonly<Play>,
  { wide, dark, bloom }: { wide: boolean; dark: boolean; bloom: boolean },
): Site {
  const world = new T.Scene();
  world.background = new T.Color(NIGHT);
  world.fog = new T.FogExp2(NIGHT, dark ? 0.001 : 0.0007);

  const own: THREE.Texture[] = [];
  const mat = palette();
  const shadow = new T.MeshBasicMaterial({
    map: shadeSheet(),
    color: 0,
    transparent: true,
    depthWrite: false,
  });

  const put: Site['put'] = (geo, material, x, y, z, cast) => {
    const m = new T.Mesh(laid(geo, material, x, y, z), material);
    m.position.set(x, y, z);
    m.receiveShadow = true;
    m.castShadow = !!cast;
    world.add(m);
    return m;
  };

  return {
    world,
    play,
    live: [],
    own,
    mat,
    wide,
    dark,
    hot: v => (bloom ? v : 1),

    put,
    box: (w, h, d, material, x, y, z, cast) => put(new T.BoxGeometry(w, h, d), material, x, y, z, cast),
    flat: (w, h, material, x, y, z) => put(new T.PlaneGeometry(w, h), material, x, y, z),

    lamp(color, reach, x, y, z) {
      const l = new T.PointLight(color, 0, reach, 1.7);
      l.position.set(x, y, z);
      world.add(l);
      return l;
    },

    shade(w, x, y, z, rx, ry, rz) {
      const m = new T.Mesh(new T.PlaneGeometry(w, 60), shadow);
      m.position.set(x, y, z);
      m.rotation.set(rx, ry, rz);
      world.add(m);
    },

    dispose() {
      world.traverse((o: Drawn) => {
        o.geometry?.dispose();
        o.material?.dispose();
      });
      own.splice(0).forEach(t => t.dispose());
    },
  };
}
