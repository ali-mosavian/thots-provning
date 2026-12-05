import type { Bus } from './types.ts';

type Listener = (arg?: string) => void;

// Devices in, intents out. Nothing here knows what a digit or a tap means to the game.
export function createBus(): Bus {
  const subs: Record<string, Set<Listener>> = {};

  return {
    on(type, fn) {
      // stored by name alone: a listener is only ever called with what its own intent carries
      const listener = fn as Listener;
      (subs[type] ??= new Set()).add(listener);
      return () => subs[type].delete(listener);
    },
    emit(type, arg) {
      [...(subs[type] ?? [])].forEach(fn => fn(arg));
    },
  };
}

const buttonAt = (e: Event) => (e.target instanceof Element ? e.target.closest('button') : null);

// Intents: digit(d) · erase · advance(via) · move(dir) · pick(cellId) · back · sound · open(id)
export function bindInput(stage: HTMLElement, bus: Bus): void {
  stage.addEventListener('pointerdown', e => {
    if (!buttonAt(e)) bus.emit('advance', 'pointer');
  });

  stage.addEventListener('click', e => {
    const d = buttonAt(e)?.dataset;
    if (!d) return;
    if (d.k) bus.emit(d.k == 'del' ? 'erase' : 'digit', d.k);
    else if (d.id) bus.emit('pick', d.id);
    else if (d.act) bus.emit(d.act, d.arg ?? 'pointer');
  });

  document.addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (/^\d$/.test(k)) bus.emit('digit', k);
    else if (k == 'Backspace' || k == 'Delete') {
      e.preventDefault();
      bus.emit('erase');
    }
    // Enter and space never click the focused button; they are the same intent everywhere
    else if (k == ' ' || k == 'Enter') {
      e.preventDefault();
      bus.emit('advance', 'key');
    } else if (k.startsWith('Arrow')) {
      e.preventDefault();
      bus.emit('move', k.slice(5).toLowerCase());
    } else if (k == 'Escape') bus.emit('back');
    else if (k == 'm' || k == 'M') bus.emit('sound');
  });
}
