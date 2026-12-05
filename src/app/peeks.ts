import type { Playable } from '../game/context.ts';

// Scenes that can be watched on their own: #trappan is the way up.
export const PEEKS: Record<string, Playable> = {
  trappan: {
    title: 'Trappan',
    done: 'Trappan',
    explain: 'Så här slutar våningen när prövningen är klar.',
    script: [['ascend']],

    ready(scene) {
      scene.gate.o = 1;
      scene.fx.beyond = 1;
      scene.torch.x = scene.torch.px = scene.gate.x - 190;
      scene.cam.x = scene.aim.x = scene.torch.x + 80;
    },
  },
};

// the first scene the address names
export const peekOf = (asked: Iterable<string>): Playable | undefined =>
  [...asked].map(name => PEEKS[name]).find(Boolean);
