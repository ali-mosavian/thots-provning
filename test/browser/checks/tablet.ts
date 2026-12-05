// What must hold of the tablet while a task stands on it.
import { TOP_BAR } from './measures.ts';
import { MOST, once, onceFor, type Check } from './types.ts';

const CHOICE_GAP = 14;
const PICTURE_MIN = { width: 40, height: 30 };
const BOX_MIN = 38;

const SPACE = /\s/g;
// a choice of a word problem: its number, "=" and its sign
const CHOICE = /^\d\s*\S\s*[+−·/]$/;

// layout boxes, not painted ones: the tablet and the keys slide in over real time, which the stepped clock does not wait for
const box = (e: HTMLElement) => ({
  left: e.offsetLeft,
  top: e.offsetTop,
  right: e.offsetLeft + e.offsetWidth,
  bottom: e.offsetTop + e.offsetHeight,
});

export const fits: Check = (bot, id, fails) => {
  if (!bot.solving()) return;
  const slab = box(bot.thot.screen.slab);
  const keys = box(bot.find('#keys'));

  if (slab.left < 0 || slab.right > bot.win.innerWidth || slab.top < TOP_BAR || slab.bottom > keys.top) {
    const task = bot.problem().text.slice(0, 24);
    const at = [slab.left, slab.top, slab.right, slab.bottom];

    if (fails.length < MOST) {
      fails.push(`${id}: the tablet for ${task} does not fit (${at}, keys at ${keys.top})`);
    }
  }
};

// 61 · 5 − 61 once showed only 61 · 5 on the tablet, so the player never saw what to subtract:
// every number of the task must stand on the tablet, in order
export const whole: Check = (bot, id, fails) => {
  if (!bot.solving()) return;

  const flat = (text: string) => text.replace(SPACE, '');
  const task = bot.problem().text;
  const written = bot.thot.slab.shown().map(e => e.textContent);
  const shown = flat(written.join(' '));

  let at = 0;
  for (const number of flat(task).match(/\d+/g) || []) {
    at = shown.indexOf(number, at);
    if (at < 0) {
      once(
        fails,
        `${id}: the tablet does not show all of ${task.slice(0, 40)} (shows ${shown.slice(0, 40)})`,
      );
      return;
    }
    at += number.length;
  }
};

// the choices of a word problem once stood as "1 = + 2 = −" and read as one equation: they must stand apart
export const apart: Check = (bot, id, fails) => {
  if (!bot.solving()) return;
  const choices = bot.thot.slab.shown().filter(e => CHOICE.test(e.textContent));

  for (let i = 1; i < choices.length; i++) {
    const gap = choices[i].offsetLeft - choices[i - 1].offsetLeft - choices[i - 1].offsetWidth;
    if (gap < CHOICE_GAP) {
      once(fails, `${id}: the choices of a word problem run together (gap ${gap}px)`);
      return;
    }
  }
};

// a picture that is part of the question must be drawn, and inside the tablet
export const drawn: Check = (bot, id, fails) => {
  if (!bot.solving()) return;
  const sheet = bot.thot.slab.el;

  for (const picture of sheet.querySelectorAll('.pix')) {
    const r = picture.getBoundingClientRect();
    const s = sheet.getBoundingClientRect();
    const small = r.width < PICTURE_MIN.width || r.height < PICTURE_MIN.height;
    const out = r.left < s.left - 1 || r.right > s.right + 1;

    if (!picture.querySelector('svg') || small || out) {
      const task = bot.problem().text.slice(0, 24);
      const size = `${Math.round(r.width)} by ${Math.round(r.height)}`;
      once(fails, `${id}: the picture of ${task} is missing or sticks out of the tablet (${size})`);
    }
  }
};

// A rope drawn twelve boxes wide once made a phone shrink the whole sheet until its boxes were 25 px: a picture must
// not be what makes the boxes small
export const roomy: Check = (bot, id, fails) => {
  if (!bot.solving()) return;
  const sheet = bot.thot.slab.el;
  const width = (e: HTMLElement) => e.offsetWidth;
  const all = (root: Element, selector: string) => [...root.querySelectorAll<HTMLElement>(selector)];

  const picture = Math.max(0, ...all(sheet, '.pix').map(width));
  const row = Math.max(
    0,
    ...all(sheet, '.row')
      .filter(e => !e.querySelector('.pix'))
      .map(e => all(e, ':scope > *').reduce((sum, child) => sum + width(child), 0)),
  );
  const unit = parseFloat(bot.win.getComputedStyle(sheet).getPropertyValue('--u'));

  if (picture > row && unit < BOX_MIN) {
    const task = bot.problem().text.slice(0, 24);
    onceFor(
      fails,
      `${id}: the picture`,
      `${id}: the picture of ${task} shrinks the boxes to ${Math.round(unit)} px`,
    );
  }
};
