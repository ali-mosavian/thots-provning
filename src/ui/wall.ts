// Thot's wall: a board that lives in the scene. It follows the camera and ends at the ibis beak.
import type { Clock, Scene } from '../engine/types.ts';
import { createBoard } from './board.ts';
import type { Wall } from './types.ts';

const UNIT = 42;
const ROOM = { w: 190, h: 156 }; // world units left of the beak inside the wall panel
const FADE_MS = 600;

export function createWall(
  el: HTMLElement,
  scene: Pick<Scene, 'onFrame' | 'anchor'>,
  clock: Pick<Clock, 'wait'>,
): Wall {
  const board = createBoard(el, 'wall');
  let fit = 1;

  scene.onFrame(() => {
    if (el.hidden) return;
    const a = scene.anchor();
    el.style.setProperty('--u', UNIT * fit * a.scale + 'px');
    el.style.transform = `translate(${a.x}px,${a.y}px) translate(-100%,-50%)`;
  });

  return {
    board,

    open(p) {
      el.classList.remove('fade');
      el.hidden = false;
      board.show(p);
      fit = board.fit(UNIT, ROOM.w, ROOM.h);
    },

    async close() {
      el.classList.add('fade');
      await clock.wait(FADE_MS);
      el.hidden = true;
    },

    hide() {
      el.hidden = true;
    },
  };
}
