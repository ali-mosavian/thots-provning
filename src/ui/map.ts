// The cards the player chooses from: the map of a floor, the pyramid of
// all floors, and the page that tells a grown-up how it goes.
import type { Bus } from '../engine/types.ts';
import { floorCard, pyramidCard, reportCard } from './map/cards.ts';
import type { MapView } from './types.ts';

export function createMap(el: HTMLElement, bus: Pick<Bus, 'on'>): MapView {
  let items: HTMLButtonElement[] = [];
  let at = 0;
  let pick: ((id: string) => void) | null = null;

  const select = (i: number) => {
    at = (i + items.length) % items.length;
    items.forEach((button, k) => button.classList.toggle('on', k == at));
    items[at].focus({ preventScroll: true });
    items[at].scrollIntoView({ block: 'nearest' });
  };

  const choose = (id: string) => {
    if (!pick || el.hidden) return;
    const done = pick;
    pick = null;
    el.hidden = true;
    done(id);
  };

  bus.on('open', choose);

  bus.on('move', dir => {
    if (!el.hidden) select(at + (dir == 'up' || dir == 'left' ? -1 : 1));
  });

  bus.on('advance', via => {
    if (el.hidden || via != 'key' || items[at].disabled) return;
    const id = items[at].dataset.arg;
    if (id != null) choose(id);
  });

  // Shows a card of buttons and resolves with the one opened; `first` is the button that starts selected.
  const show = (html: string, first: (button: HTMLButtonElement) => boolean) => {
    el.innerHTML = html;
    items = [...el.querySelectorAll('button')];
    el.hidden = false;
    el.scrollTop = 0;
    select(Math.max(0, items.findIndex(first)));

    return new Promise<string>(done => {
      pick = done;
    });
  };

  return {
    get open() {
      return !el.hidden;
    },

    // Resolves with the id of the room opened, or `floors`. The first room not yet done starts selected.
    choose(level, progress, notes = {}, above) {
      const next = level.chambers.find(room => !progress.isDone(room.id)) ?? level.trial;
      return show(floorCard(level, progress, notes, above), button => button.dataset.arg == next.id);
    },

    // Resolves with the id of the floor opened, or `report`.
    floors(levels, progress, here) {
      return show(pyramidCard(levels, progress), button => button.dataset.arg == here);
    },

    // Resolves when it is closed.
    report(levels, progress, now = Date.now()) {
      return show(reportCard(levels, progress, now), () => true);
    },
  };
}
