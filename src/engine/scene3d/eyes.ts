// The player's eyes: behind the torch, at head height, looking down the passage, and up the stairs on them.
import type * as THREE from 'three';
import type { Camera, Flight, Plan, Torch } from '../types.ts';
import { clamp } from '../clock.ts';
import { STRIDE, WALLX } from '../scene/measures.ts';
import { rise } from '../scene/plan.ts';
import { BEHIND, DEPTH, FOV, HAND, NEAR, SPAN } from './measures.ts';
import type { Placed } from './obstacles/types.ts';
import type { Port } from './renderer.ts';
import { T } from './three.ts';

/**
 * x: the player's place. yaw: 0 looks down the passage, 1 faces Thot's wall from `back` units away.
 * hand: the torch's place sideways. tilt: 1 looks down into a pit.
 */
export interface Eye extends Camera {
  yaw: number;
  back: number;
  hand: number;
  tilt: number;
}

export interface EyeAim extends Eye {
  follow: boolean;
}

/** What the parts of a hall read of the eyes. */
export interface Gaze {
  readonly cam: Eye;
  /** the obstacle whose signs the player has stepped up to */
  readonly reading: Placed | null;
  /** the height of the eyes */
  readonly eyeY: number;
}

export interface Eyes extends Gaze {
  readonly aim: EyeAim;
  /** Back to the start of a passage. */
  reset(): void;
  quake(v: number): void;
  /** rdt is the frame's time and dt the same capped: the eyes never fall behind, the shaking never jumps. */
  update(torch: Torch, laid: Plan, rdt: number, dt: number): void;
  /** where a point of the world is on screen; the flat scene's y, and z across the passage */
  screen(x: number, y: number, z?: number): [x: number, y: number];
  /** A closer look at what lies ahead of x. */
  lookAhead(x: number, zoom: number): void;
  /** Straight on, as close as shows the whole panel. */
  lookAtWall(): void;
  /** Steps up to the signs of `block` until they fill the view, or stays at x; the torch `hand` aside. */
  read(block: Placed | null, x: number, hand: number): void;
}

const REST: Eye = { x: 110, y: 0, z: 1, yaw: 0, back: 300, hand: HAND, tilt: 0 };
const EASED = ['x', 'y', 'z', 'yaw', 'back', 'hand', 'tilt'] as const;
const EASE = 2.3;
const CARRIED = 34; // the height the flat scene carries the torch at
const HEAD = 14;
const PANEL = { w: 400, h: 192 }; // Thot's wall, and the share of the view it may fill
const FILL = { w: 0.94, h: 0.44 };

export function createEyes(camera: THREE.PerspectiveCamera, port: Port, calm: boolean): Eyes {
  const point = new T.Vector3();
  let cam: Eye = { ...REST };
  let aim: EyeAim = { ...REST, follow: false };
  let reading: Placed | null = null;
  let eyeY = HEAD;
  let shake = 0;

  const jolt = () => (calm ? 0 : (Math.random() - 0.5) * shake * 7);
  const turn = (to: Partial<EyeAim>) => Object.assign(aim, to);

  // cam.yaw turns the eyes to Thot's wall and steps them back until the whole panel shows.
  function look(torch: Torch, flight: Flight, jx: number, jy: number) {
    const w = cam.yaw;
    const x = cam.x - BEHIND * (1 - w);
    const gait = torch.y - CARRIED + rise(flight, torch.x);
    const eye = HEAD + rise(flight, x + 50) - gait * 0.6;
    const slope = rise(flight, x + 330) - rise(flight, x + 50);
    const fov = FOV / cam.z;
    eyeY = eye;

    // on level ground the head dips and sways with every stride
    const level = calm || torch.x > flight.foot ? 0 : clamp(Math.abs(torch.vx) / 180) * (1 - w);
    const stride = (torch.x / STRIDE) * Math.PI;
    const bob = -Math.abs(Math.sin(stride)) * 3 * level;
    const sway = Math.cos(stride) * 2 * level;

    if (camera.fov != fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    camera.position.set(x + jx, eye * (1 - w) - cam.y * w + jy + bob, (cam.back - DEPTH) * w + sway);
    camera.lookAt(
      x + 600 * (1 - w),
      (eye - 30 + slope * 1.6 - 170 * cam.tilt) * (1 - w) - cam.y * w,
      -DEPTH * w,
    );
    camera.updateMatrixWorld();
    camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
  }

  return {
    get cam() {
      return cam;
    },
    get aim() {
      return aim;
    },
    get reading() {
      return reading;
    },
    get eyeY() {
      return eyeY;
    },

    reset() {
      cam = { ...REST };
      aim = { ...REST, follow: false };
      reading = null;
    },
    quake(v) {
      shake = v;
    },

    update(torch, { doors, flight }, rdt, dt) {
      if (aim.follow) {
        reading = null;
        turn({ x: torch.x, y: 0, z: 1, yaw: 0, hand: HAND });
      }

      // the eyes drop to a pit that has begun to open ahead or lies underfoot
      const eyes = cam.x - BEHIND;
      aim.tilt = +doors.some(d => !!d.pit && d.o > 0 && d.pit.to > eyes && d.pit.from - eyes < 300);

      const a = 1 - Math.exp(-rdt * EASE);
      for (const key of EASED) cam[key] += (aim[key] - cam[key]) * a;

      shake *= Math.exp(-dt * 1.2);
      look(torch, flight, jolt(), jolt());
    },

    screen(x, y, z = 0) {
      point.set(x, -y, z).project(camera);
      return [((point.x + 1) / 2) * port.W, ((1 - point.y) / 2) * port.H];
    },

    lookAhead(x, zoom) {
      turn({ follow: false, x, y: 0, z: zoom, yaw: 0, hand: HAND });
    },
    lookAtWall() {
      const back = Math.max(PANEL.w / FILL.w / (SPAN * camera.aspect), PANEL.h / FILL.h / SPAN);
      turn({ follow: false, x: WALLX, y: 0, z: 1, yaw: 1, back });
    },
    read(block, x, hand) {
      reading = block;
      const place = block ? block.face - NEAR + BEHIND : x;
      turn({ follow: false, x: place, y: 0, z: 1, yaw: 0, hand });
    },
  };
}
