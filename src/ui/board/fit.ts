// Shrinks the unit until the sheet fits the room it is given; returns the factor.
export function fitSheet(root: HTMLElement, unit: number, maxW: number, maxH: number): number {
  root.style.setProperty('--u', unit + 'px');
  const factor = Math.min(1, maxW / root.offsetWidth, maxH / root.offsetHeight);

  root.style.setProperty('--u', unit * factor + 'px');
  return factor;
}
