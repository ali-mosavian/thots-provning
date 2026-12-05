import { clamp } from '../engine/clock.ts';
import type { Clock, Scene } from '../engine/types.ts';

const FIRST_FRAME = 0.016; // seconds, when there is no frame before to measure from
const SHORTEST = 0.001;
const LONGEST = 1;

export interface Loop {
  // moves the game `dt` seconds on, without drawing it
  tick(dt: number): void;
  // a tick and a drawing for every frame of the display
  start(): void;
}

export function createLoop(clock: Pick<Clock, 't' | 'tick'>, scene: Pick<Scene, 'update' | 'render'>): Loop {
  let last = 0;

  function tick(dt: number): void {
    clock.tick(dt);
    scene.update(clock.t, dt);
  }

  function frame(now: number): void {
    const dt = clamp(now / 1000 - last || FIRST_FRAME, SHORTEST, LONGEST);
    last = now / 1000;

    tick(dt);
    scene.render(clock.t);
    requestAnimationFrame(frame);
  }

  return {
    tick,
    start() {
      requestAnimationFrame(frame);
    },
  };
}
