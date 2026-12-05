// The listeners of the room being played, so that it can be left: dropped, whatever waited on them never continues.
import type { Bus } from '../engine/types.ts';

export interface Scope {
  // as `bus.on`, until the returned function is called or the scope is dropped
  listen: Bus['on'];
  drop(): void;
}

export function createScope(bus: Pick<Bus, 'on'>): Scope {
  const live = new Set<() => void>();

  return {
    listen(type, fn) {
      const off = bus.on(type, fn);
      const stop = () => {
        off();
        live.delete(stop);
      };

      live.add(stop);
      return stop;
    },

    drop() {
      live.forEach(stop => stop());
    },
  };
}
