const SIZE = 160;

// Film grain over the scene, and a lighter grain in the stone of the tablet.
export function paintGrain(scene: HTMLElement, slab: HTMLElement): void {
  const tile = document.createElement('canvas');
  tile.width = tile.height = SIZE;

  const c = tile.getContext('2d');
  if (!c) return;
  const image = c.createImageData(SIZE, SIZE);

  // grey noise from `lo` and `span` up, as a CSS image
  const noise = (lo: number, span: number) => {
    for (let i = 0; i < image.data.length; i += 4) {
      const grey = lo + Math.random() * span;
      image.data[i] = grey;
      image.data[i + 1] = grey;
      image.data[i + 2] = grey;
      image.data[i + 3] = 255;
    }
    c.putImageData(image, 0, 0);
    return `url(${tile.toDataURL()})`;
  };

  scene.style.backgroundImage = noise(150, 105);
  slab.style.backgroundImage = noise(226, 29) + ',' + getComputedStyle(slab).backgroundImage;
}
