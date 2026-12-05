import { STRIDE } from '../engine/scene.ts';
import type { Audio, Scene } from '../engine/types.ts';

const WALKING = 60; // units a second: slower than this is not a stride

// a footfall for every stride on level ground; the stairs and the leaps sound their own
export function soundStrides(
  scene: Pick<Scene, 'onFrame' | 'torch' | 'flight'>,
  audio: Pick<Audio, 'sfx'>,
): void {
  let strides = 0;

  scene.onFrame(() => {
    const torch = scene.torch;
    const n = Math.floor(torch.x / STRIDE);
    const onGround = !torch.lift && !torch.carried && torch.x < scene.flight.foot;

    if (n != strides && Math.abs(torch.vx) > WALKING && onGround) audio.sfx.pace();
    strides = n;
  });
}
