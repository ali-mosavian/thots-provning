// Everything on screen that is not the corridor or a sheet: counters, Thot's words and picture,
// the keys, the tablet's rise, the cards. It shows what it is told and decides nothing.
import type { Point } from '../engine/types.ts';
import type { Picture } from '../math/types.ts';
import { find, retrigger } from './dom.ts';
import { picture } from './pictures.ts';
import { paintGrain } from './screen/grain.ts';
import type { Screen } from './types.ts';

export { stars } from './stars.ts';

const FLAME =
  'M12 3c1 3.500 5 5.500 5 10.500a5 5 0 0 1-10 0c0-1.800.700-3 1.700-4.200.300 1.700.900 2.500 1.800 2.800C10 9.500 10.800 6 12 3z';
const ERASE =
  '<svg viewBox="0 0 24 24"><path d="M9 6h11v12H9l-5-6zM12.500 9.500l5 5M17.500 9.500l-5 5"/></svg>';

const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
const TORCHES = [0, 1, 2];
const WORD_DELAY = 38; // ms between the words of what Thot says

// what the sheet's room leaves free around the tablet
const SIDE_MARGIN = 32;
const HEAD_ROOM = 250;
const NARROW = 700; // a stage this wide or narrower is a phone
const UNIT = { narrow: 46, wide: 52 };

const keypad = (): string =>
  DIGITS.map(d => `<button data-k="${d}">${d}</button>`).join('') +
  `<button data-k="del" aria-label="Sudda">${ERASE}</button>`;

export function createScreen(stage: HTMLElement): Screen {
  const touch = matchMedia('(pointer:coarse)').matches;

  const cap = find(stage, '#cap');
  const hint = find(stage, '#hint');
  const keys = find(stage, '#keys');
  const slab = find(stage, '#slab');
  const pic = find(stage, '#pic');
  const end = find(stage, '#end');
  const gold = find(stage, '#gold');
  const key = find(stage, '#keyslot');
  const tor = find(stage, '#tor');
  const snd = find(stage, '#snd');
  const back = find(stage, '#back');
  const title = find(stage, '#title');
  const place = find(stage, '.place');

  keys.innerHTML = keypad();
  hint.textContent = touch ? 'Tryck för att fortsätta' : 'Mellanslag för att fortsätta';
  paintGrain(find(stage, '.grain'), slab);
  stage.tabIndex = -1;
  stage.focus({ preventScroll: true });

  // the middle of an element, measured from the corner of the stage
  const centre = (el: HTMLElement): Point => {
    const r = el.getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    return [r.left - s.left + r.width / 2, r.top - s.top + r.height / 2];
  };

  // the same picture again is left as it is, so that it does not start over
  function showPicture(p?: Picture | null): void {
    const shown = JSON.stringify(p ?? null);
    if (shown == pic.dataset.key) return;

    pic.dataset.key = shown;
    pic.innerHTML = picture(p);
    pic.hidden = !p;
  }

  return {
    touch,
    slab,
    sheet: find(stage, '#sheet'),
    wall: find(stage, '#wall'),
    map: find(stage, '#map'),
    vault: find(stage, '#vault'),
    goldAt: () => centre(gold),
    keyAt: () => centre(key),

    say(text, tip) {
      cap.className = tip ? 'tip' : '';
      cap.innerHTML = text
        .split(' ')
        .map((word, i) => `<span style="animation-delay:${i * WORD_DELAY}ms">${word}</span>`)
        .join(' ');
    },

    hint(on) {
      hint.hidden = !on;
    },

    picture: showPicture,

    input(on) {
      slab.classList.toggle('up', on);
      keys.classList.toggle('up', on);
    },

    // the tablet alone, when Thot is the one who writes on it
    tablet(on) {
      slab.classList.toggle('up', on);
    },

    // the keys alone, for answers that are not written on the tablet
    keys(on) {
      keys.classList.toggle('up', on);
    },

    get solving() {
      return slab.classList.contains('up');
    },

    // how much room a sheet may take on the tablet
    room() {
      const s = stage.getBoundingClientRect();
      const pad = parseFloat(getComputedStyle(slab).paddingLeft);
      return {
        w: s.width - SIDE_MARGIN - 2 * pad,
        h: s.height - keys.offsetHeight - HEAD_ROOM,
        unit: s.width <= NARROW ? UNIT.narrow : UNIT.wide,
      };
    },

    place(text) {
      place.textContent = text;
    },

    torches(n) {
      tor.innerHTML = TORCHES.map(
        i => `<svg viewBox="0 0 24 24" class="${i < n ? '' : 'out'}"><path d="${FLAME}"/></svg>`,
      ).join('');
    },

    gold(n, bump) {
      find(gold, 'b').textContent = String(n);
      if (bump) retrigger(gold, 'bump');
    },

    key(on) {
      key.classList.toggle('on', on);
    },

    sound(on) {
      snd.classList.toggle('off', !on);
      find<SVGElement>(snd, '.w').style.display = on ? '' : 'none';
    },

    back(on) {
      back.hidden = !on;
    },

    title(on) {
      title.classList.toggle('gone', !on);
    },

    // the title waits while saved progress is fetched
    loading(on) {
      const waiting = 'Thot letar upp din väg …';
      const ready = touch ? 'Tryck för att tända facklan' : 'Tryck mellanslag för att tända facklan';
      find(title, '.go').textContent = on ? waiting : ready;
    },

    // `won` is what stands under the heading: the stars of the room just played
    card(head, text, button, won = '') {
      find(end, 'h2').textContent = head;
      find(end, '.won').innerHTML = won;
      find(end, '.text').textContent = text;
      find(end, 'button').textContent = button;
      end.hidden = false;
    },

    reset() {
      end.hidden = true;
      cap.innerHTML = '';
      hint.hidden = true;
      showPicture(null);
      slab.classList.remove('up');
      keys.classList.remove('up');
    },
  };
}
