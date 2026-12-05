import type { Bot } from '../bot.ts';

export interface Painting {
  canvas: HTMLCanvasElement;
  // the colours of a part of it, four numbers to a pixel
  pixels(x: number, y: number, width: number, height: number): Uint8ClampedArray;
}

// The picture as the flat scene paints it now.
export function painted({ thot, find }: Bot): Painting {
  thot.scene.render(thot.clock.t);

  const canvas = find<HTMLCanvasElement>('#cv');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('the canvas of the scene is not a flat one');

  return {
    canvas,
    pixels: (x, y, width, height) => ctx.getImageData(x, y, width, height).data,
  };
}
