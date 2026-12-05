// Laid stone: the two sheets it is drawn on, the materials cut from them, and how a sheet lies on a mesh.
import type * as THREE from 'three';
import { rgb } from '../brush.ts';
import { glyph } from '../scene/carvings.ts';
import { hash } from '../scene/math.ts';
import { HALF, TALL } from './measures.ts';
import { sheet } from './sheets.ts';
import { T } from './three.ts';

/** The size one repeat of a sheet covers, in world units. */
type Tile = readonly [across: number, up: number];

const COURSES = 6;
const FRIEZE = 50; // the height of the band of signs under the ceiling, and of the plinth at the floor

// a wall from floor to ceiling, 1200 units long: frieze of signs, six courses, plinth with the lapis band
function wallSheet(): THREE.Texture {
  const t = sheet('wall', 2048, 716, g => {
    const course = (TALL - 2 * FRIEZE) / COURSES;
    const foot = TALL - FRIEZE;

    g.scale(2048 / 1200, 716 / TALL);
    g.fillStyle = '#5a4933';
    g.fillRect(0, 0, 1200, TALL);

    for (let j = 0; j < COURSES; j++) {
      for (let i = -1; i < 11; i++) {
        const x = i * 120 + (j % 2) * 60;
        const y = FRIEZE + j * course;
        g.fillStyle = rgb([182, 157, 116], 0.9 + 0.2 * hash((i + 10) % 10, j));
        g.fillRect(x + 1, y + 1, 118, course - 2);
        g.fillStyle = 'rgba(255,240,210,.16)';
        g.fillRect(x + 1, y + 1, 118, 1.4);
      }
    }

    g.fillStyle = '#a48b63';
    g.fillRect(0, 0, 1200, FRIEZE);
    g.fillStyle = '#6b5539';
    g.fillRect(0, 46, 1200, 2.5);
    g.fillRect(0, 5, 1200, 1.5);

    g.lineWidth = 2;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    for (let i = 0; i < 20; i++) {
      const sign = (hash(i, 9) * 8) | 0;
      g.strokeStyle = 'rgba(255,236,200,.22)';
      glyph(g, sign, i * 60 + 30.8, 26.8, 12);
      g.strokeStyle = 'rgba(62,44,24,.62)';
      glyph(g, sign, i * 60 + 30, 26, 12);
    }

    for (let i = 0; i < 8; i++) {
      g.fillStyle = rgb([140, 118, 84], 0.9 + 0.2 * hash(i, 5));
      g.fillRect(i * 150 + 1, foot + 1, 148, 49);
    }
    g.fillStyle = '#2f5ea8';
    g.fillRect(0, foot + 4, 1200, 6);
    g.fillStyle = '#d8a94a';
    g.fillRect(0, foot + 12.5, 1200, 1.5);
  });

  t.offset.y = HALF / TALL; // the sheet's foot at the floor
  return t;
}

// plain laid slabs, 300 by 200 units
const slabSheet = () =>
  sheet('slab', 512, 512, g => {
    g.scale(512 / 300, 512 / 200);
    g.fillStyle = '#4a3c2c';
    g.fillRect(0, 0, 300, 200);

    for (let j = 0; j < 2; j++) {
      for (let i = -1; i < 2; i++) {
        g.fillStyle = rgb([168, 144, 106], 0.86 + 0.26 * hash((i + 2) % 2, j + 11));
        g.fillRect(i * 150 + j * 75 + 1.5, j * 100 + 1.5, 147, 97);
      }
    }
  });

// the two kinds of laid stone, and the size one repeat of each covers
const LAID = {
  wall: { sheet: wallSheet, tile: [1200, TALL] },
  slab: { sheet: slabSheet, tile: [300, 200] },
} satisfies Record<string, { sheet: () => THREE.Texture; tile: Tile }>;

// the tile of each laid material: kept beside it, since three types a material's own userData as `any`
const tiled = new WeakMap<THREE.Material, Tile>();

function stone(kind: keyof typeof LAID, color = 0xffffff): THREE.MeshStandardMaterial {
  const map = LAID[kind].sheet();
  const m = new T.MeshStandardMaterial({
    map,
    bumpMap: map,
    bumpScale: 1.6,
    color,
    roughness: 0.95,
    metalness: 0,
  });
  tiled.set(m, LAID[kind].tile);
  return m;
}

// A hex colour is read as it looks on screen; an untextured stone given it raw would be far paler than
// the drawn stone beside it.
export const plain = (color: number, map: THREE.Texture | null = null): THREE.MeshStandardMaterial =>
  new T.MeshStandardMaterial({
    color: new T.Color(color).convertSRGBToLinear(),
    map,
    roughness: 0.95,
    metalness: 0,
  });

/** The stone and iron a hall is built of. */
export interface Palette {
  walls: THREE.MeshStandardMaterial;
  paving: THREE.MeshStandardMaterial;
  roof: THREE.MeshStandardMaterial;
  slabs: THREE.MeshStandardMaterial;
  shaft: THREE.MeshStandardMaterial;
  pale: THREE.MeshStandardMaterial;
  frame: THREE.MeshStandardMaterial;
  pillar: THREE.MeshStandardMaterial;
  bedrock: THREE.MeshStandardMaterial;
  clay: THREE.MeshStandardMaterial;
  treads: THREE.MeshStandardMaterial;
  iron: THREE.MeshStandardMaterial;
}

export const palette = (): Palette => ({
  walls: stone('wall'),
  paving: stone('slab'),
  roof: stone('slab', 0x8f7a5c),
  slabs: stone('slab', 0xcbb692),
  shaft: stone('slab', 0x6b5b45),
  pale: stone('slab', 0xd9c7a0),
  frame: plain(0x9d8765),
  pillar: plain(0xa8926c),
  bedrock: plain(0x211c28),
  clay: plain(0xb06a44),
  treads: plain(0xa8946f),
  iron: new T.MeshStandardMaterial({ color: 0x33271a, roughness: 0.7, metalness: 0.2 }),
});

const isCylinder = (geo: THREE.BufferGeometry): geo is THREE.CylinderGeometry =>
  geo.type === 'CylinderGeometry';

// how many times a sheet goes round a turned shape; none for a shape with flat faces
function turns(geo: THREE.BufferGeometry): number {
  if (isCylinder(geo)) return Math.max(1, Math.round((geo.parameters.radiusBottom * 6.3) / 150));
  return geo.type === 'LatheGeometry' ? 2 : 0;
}

// Lays a sheet on a mesh by size: one repeat covers tx by ty units whatever the shape, so every mesh shares
// one copy of each sheet.
function wrap(geo: THREE.BufferGeometry, [tx, ty]: Tile, ox: number, oy: number, oz: number) {
  const { position, normal, uv } = geo.attributes;
  const around = turns(geo);

  for (let i = 0; i < position.count; i++) {
    const ax = Math.abs(normal.getX(i));
    const ay = Math.abs(normal.getY(i));
    const az = Math.abs(normal.getZ(i));
    const x = position.getX(i) + ox;
    const y = position.getY(i) + oy;
    const z = position.getZ(i) + oz;

    if (around) uv.setXY(i, uv.getX(i) * around, y / ty);
    else if (ax >= ay && ax >= az) uv.setXY(i, z / tx, y / ty);
    else if (ay >= az) uv.setXY(i, x / tx, z / ty);
    else uv.setXY(i, x / tx, y / ty);
  }
}

/** The geometry, with the material's sheet laid on it as it lies at (x, y, z). A plain material has none. */
export function laid<G extends THREE.BufferGeometry>(
  geo: G,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
): G {
  const tile = tiled.get(mat);
  if (tile) wrap(geo, tile, x, y, z);
  return geo;
}
