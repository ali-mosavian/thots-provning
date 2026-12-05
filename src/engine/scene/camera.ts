import type { Aim, Camera, Point } from '../types.ts';

/** The stage in CSS pixels, how many of them a world unit is at zoom 1, and device pixels to each. */
export interface Viewport {
  W: number;
  H: number;
  S: number;
  DPR: number;
}

/** How the world lies on the screen in one frame: scale, where its origin is, and the part of it in view. */
export interface Lens {
  k: number;
  ox: number;
  oy: number;
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

export interface SceneCamera {
  readonly cam: Camera;
  readonly aim: Aim;
  reset(): void;
  sx(x: number): number;
  sy(y: number): number;
  scale(): number;
  /** the world point under a point of the stage */
  toWorld(px: number, py: number): Point;
  quake(v: number): void;
  /**
   * ground, climb: how far down the floor under the torch lies, and how far up the stairs have brought it.
   * dt is the frame's time and `step` the same capped: the camera never falls behind, the shaking never jumps.
   */
  update(torchX: number, ground: number, climb: number, dt: number, step: number): void;
  lens(): Lens;
}

const HORIZON = 0.45; // how far down the view the camera's own height lies
const BELOW = 0.55; // and the rest of the view, under it
const MARGIN = 30; // drawn beyond the edges of the view
const START = { x: 250, y: -10, z: 1 };
const AHEAD = 80; // the camera leads the torch it follows
const EASE = 2.3;

export function createCamera(port: Viewport, calm: boolean): SceneCamera {
  let cam: Camera = { ...START };
  let aim: Aim = { ...START, follow: false };
  let shake = 0;
  let shakeX = 0;
  let shakeY = 0;

  const scale = () => port.S * cam.z;
  const jolt = () => (calm ? 0 : (Math.random() - 0.5) * shake * 5);

  return {
    get cam() {
      return cam;
    },
    get aim() {
      return aim;
    },
    reset() {
      cam = { ...START };
      aim = { ...START, follow: false };
    },

    sx: x => port.W / 2 + (x - cam.x) * port.S * cam.z,
    sy: y => port.H * HORIZON + (y - cam.y) * port.S * cam.z,
    scale,
    toWorld(px, py) {
      const k = scale();
      return [(px - port.W / 2) / k + cam.x, (py - port.H * HORIZON) / k + cam.y];
    },

    quake(v) {
      shake = v;
    },

    update(torchX, ground, climb, dt, step) {
      if (aim.follow) {
        aim.x = torchX + AHEAD;
        aim.y = START.y + ground - climb;
        aim.z = 1;
      }

      const a = 1 - Math.exp(-dt * EASE);
      cam.x += (aim.x - cam.x) * a;
      cam.y += (aim.y - cam.y) * a;
      cam.z += (aim.z - cam.z) * a;

      shake *= Math.exp(-step * 1.2);
      shakeX = jolt();
      shakeY = jolt();
    },

    lens() {
      const { W, H } = port;
      const k = scale();
      return {
        k,
        ox: W / 2 - cam.x * k + shakeX,
        oy: H * HORIZON - cam.y * k + shakeY,
        x0: cam.x - W / 2 / k - MARGIN,
        x1: cam.x + W / 2 / k + MARGIN,
        y0: cam.y - (H * HORIZON) / k - MARGIN,
        y1: cam.y + (H * BELOW) / k + MARGIN,
      };
    },
  };
}
