export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const easeInOut = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
export const linear = u => u;

// One clock times everything, so a test can step the game exactly as the display does.
export function createClock() {
  const tweens = [];
  let t = 0;
  const tween = (o, k, to, ms, ease = easeInOut) => new Promise(done => tweens.push({ o, k, a: o[k], b: to, t: 0, d: ms / 1000, ease, done }));
  return {
    get t() { return t; },
    tween,
    wait: ms => tween({ v: 0 }, 'v', 1, ms),
    tick(dt) {
      t += dt;
      for (let i = tweens.length - 1; i >= 0; i--) {
        const w = tweens[i]; w.t += dt;
        const u = clamp(w.t / w.d);
        w.o[w.k] = w.a + (w.b - w.a) * w.ease(u);
        if (u >= 1) { tweens.splice(i, 1); w.done(); }
      }
    },
    // Dropping the tweens leaves whatever awaited them waiting forever, which is how a run is abandoned.
    clear() { tweens.length = 0; },
  };
}
