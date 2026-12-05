// kort division is taught as in the textbook's film: a ring around the digit being divided and the divisor, nothing else
import { find } from '../../../src/ui/dom.ts';
import type { Bot } from '../bot.ts';
import { once, type Check } from './types.ts';

interface Placed {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

const DIGITS = '.num .c.fx';
const REMAINDERS = '.num .c.sm';
const DIVISOR = '.den .c.fx';

// where a box stands on the sheet, as laid out
function placeOn(sheet: HTMLElement, box: HTMLElement, { win }: Bot): Placed {
  let left = 0;
  let top = 0;
  for (let n: Element | null = box; n instanceof win.HTMLElement && n != sheet; n = n.offsetParent) {
    left += n.offsetLeft;
    top += n.offsetTop;
  }
  return { left, top, right: left + box.offsetWidth, bottom: top + box.offsetHeight };
}

export const ringed: Check = (bot, id, fails) => {
  const { slab } = bot.thot;
  if (!bot.solving()) return;

  const task = bot.problem();
  const selected = slab.sel ?? '';
  if (task.skill != 'div' || selected[0] != 'q') return;

  const say = (message: string) => once(fails, `${id}: ${message}`);
  const place = (box: HTMLElement) => placeOn(slab.el, box, bot);
  const middle = (box: HTMLElement) => {
    const at = place(box);
    return new bot.win.DOMPoint(at.left + box.offsetWidth / 2, at.top + box.offsetHeight / 2);
  };

  const path = slab.el.querySelector<SVGPathElement>('svg.ring path');
  if (!path || !path.getAttribute('d')) {
    return say('kort division shows no ring around the digit being divided');
  }

  const col = selected.slice(1);
  const digits = [...slab.el.querySelectorAll<HTMLElement>(DIGITS)];

  // the remainder boxes once stood in line between the digits and pushed 738 apart into 7 3 8: they belong small,
  // above the number
  for (let i = 1; i < digits.length; i++) {
    if (place(digits[i]).left - place(digits[i - 1]).right > digits[i].offsetWidth * 0.5) {
      return say(`the digits of ${task.text} are pushed apart by the remainder boxes`);
    }
  }
  for (const remainder of slab.el.querySelectorAll<HTMLElement>(REMAINDERS)) {
    if (place(remainder).bottom > place(digits[0]).top + digits[0].offsetHeight * 0.35) {
      return say(`a remainder box of ${task.text} is not above the digits`);
    }
  }

  for (const digit of digits) {
    if (path.isPointInFill(middle(digit)) != (digit.dataset.col == col)) {
      return say(`the ring is around the wrong digit of ${task.text} at box ${selected}`);
    }
  }
  if (!path.isPointInFill(middle(find(slab.el, DIVISOR)))) {
    say(`the ring leaves out the divisor of ${task.text}`);
  }
};
