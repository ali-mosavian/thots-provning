import { linear } from '../../engine/clock.ts';
import { pitOf } from './moves.ts';
import type { ObstacleRule } from './types.ts';

const BOARD = 92; // from each bank to where the boat is boarded and left
const RIDE_MS = 3200;

export const ferry: ObstacleRule = {
  meet: 'Nilen står i salen. Räkna, så kommer vassbåten längs repet.',
  opened: 'Repet spänns. Båten kommer.',

  async open({ scene, clock, audio }, d) {
    const pit = pitOf(d);

    scene.look((pit.from + pit.to) / 2, 0, 0.8);
    audio.sfx.chain(1.2);
    await clock.tween(d, 'o', 1, 2400);
    await clock.wait(300);
  },

  async cross({ scene, clock, audio }, d) {
    const torch = scene.torch;
    const pit = pitOf(d);

    await scene.walkTo(pit.from + BOARD);
    audio.sfx.foot(2);

    torch.carried = true;
    audio.sfx.sand(RIDE_MS / 1000);
    clock.tween(d, 'ride', 1, RIDE_MS, linear);
    await scene.walkTo(pit.to - BOARD, RIDE_MS, linear);

    torch.carried = false;
    audio.sfx.thud();
    await scene.walkTo(pit.to + 44);
  },
};
