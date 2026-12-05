import type { Clock, Ease } from './types.ts';

export const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
export const easeInOut: Ease = u => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
export const linear: Ease = u => u;

interface Tween {
  write(value: number): void;
  from: number;
  to: number;
  t: number;
  seconds: number;
  ease: Ease;
  done(): void;
}

// One clock times everything, so a test can step the game exactly as the display does.
export function createClock(): Clock {
  const tweens: Tween[] = [];
  let t = 0;

  function tween<K extends PropertyKey, T extends Record<K, number>>(
    o: T,
    k: K,
    to: number,
    ms: number,
    ease: Ease = easeInOut,
  ): Promise<void> {
    const target: Record<K, number> = o;
    const write = (value: number) => {
      target[k] = value;
    };
    return new Promise(done =>
      tweens.push({ write, from: target[k], to, t: 0, seconds: ms / 1000, ease, done }),
    );
  }

  return {
    get t() {
      return t;
    },
    tween,
    wait: ms => tween({ v: 0 }, 'v', 1, ms),

    tick(dt) {
      t += dt;
      for (let i = tweens.length - 1; i >= 0; i--) {
        const w = tweens[i];
        w.t += dt;
        const u = clamp(w.t / w.seconds);
        w.write(w.from + (w.to - w.from) * w.ease(u));
        if (u >= 1) {
          tweens.splice(i, 1);
          w.done();
        }
      }
    },

    // Dropping the tweens leaves whatever awaited them waiting forever, which is how a run is abandoned.
    clear() {
      tweens.length = 0;
    },
  };
}
