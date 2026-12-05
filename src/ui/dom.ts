// Small tools for making and finding elements.

const SVG = 'http://www.w3.org/2000/svg';

export function el(tag: string, cls: string, text?: string | number | null): HTMLElement {
  const made = document.createElement(tag);
  made.className = cls;
  if (text != null) made.textContent = String(text);
  return made;
}

export function svgEl(tag: string, attrs: Record<string, string | number>): SVGElement {
  const made = document.createElementNS(SVG, tag);
  for (const [name, value] of Object.entries(attrs)) made.setAttribute(name, String(value));
  return made;
}

// An element the page is built with: without it nothing works, so it is not looked for twice.
export function find<E extends Element = HTMLElement>(root: ParentNode, selector: string): E {
  const found = root.querySelector<E>(selector);
  if (!found) throw new Error(`Saknas på sidan: ${selector}`);
  return found;
}

// Starts a class's animation over: the layout is read in between, or the browser sees no change.
export function retrigger(d: Element, cls: string): void {
  d.classList.remove(cls);
  d.getBoundingClientRect();
  d.classList.add(cls);
}
