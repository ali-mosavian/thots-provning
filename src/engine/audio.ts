import type { Audio, MusicMode, Sfx } from './types.ts';
import { createRig, MASTER, type Rig } from './audio/rig.ts';
import { playNoise, playTone, type NoiseOptions, type ToneOptions } from './audio/voices.ts';

// The music steps back while there is something to work out and swells while the torch travels or a door opens.
export const MUSIC = { still: 0, solve: 0.18, calm: 0.7, travel: 1.9 };

// how slowly the music reaches the level of each mode
const SWELL: Record<MusicMode, number> = { still: 0.12, solve: 0.45, calm: 0.9, travel: 0.9 };
const HUSHED = 0.3;

export function createAudio(): Audio {
  let rig: Rig | null = null;
  let on = true;
  let mode: MusicMode = 'calm';
  let quiet = false;
  let far: ReturnType<typeof setTimeout> | undefined;

  const level = () => MUSIC[mode] * (quiet ? HUSHED : 1);

  function unlock() {
    if (rig) return;
    try {
      rig = createRig(on, level());
    } catch {
      rig = null;
    }
  }

  const tone = (hz: number, seconds: number, volume: number, options?: ToneOptions) => {
    if (rig) playTone(rig, hz, seconds, volume, options);
  };
  const noise = (seconds: number, volume: number, hz: number, options?: NoiseOptions) => {
    if (rig) playNoise(rig, seconds, volume, hz, options);
  };
  const arp = (notes: number[], seconds: number, volume: number, gapMs: number) =>
    notes.forEach((hz, i) => setTimeout(() => tone(hz, seconds, volume - i * 0.012), i * gapMs));

  const sfx: Sfx = {
    carve() {
      noise(0.09, 0.16, 1900, { type: 'bandpass', q: 2 });
      tone(740, 0.14, 0.025);
    },
    step: () => tone(520, 0.5, 0.04),
    wake() {
      noise(2.7, 0.4, 320, { type: 'bandpass', q: 0.6 });
      tone(98, 3, 0.09, { to: 392 });
    },
    thud: () => tone(130, 0.4, 0.32, { wet: false, to: 46 }),
    // links running over a wheel for d seconds
    chain(d) {
      noise(d, 0.5, 150);
      for (let i = 0; i < d * 13; i++) {
        setTimeout(() => noise(0.05, 0.22, 2300 + 500 * (i % 3), { type: 'bandpass', q: 7 }), i * 77);
      }
    },
    // sand running down a chute for d seconds
    sand(d) {
      noise(d, 0.2, 3400, { type: 'bandpass', q: 0.6 });
      noise(d, 0.12, 900, { type: 'bandpass', q: 0.8 });
    },
    chime: () => arp([392, 587.3, 784, 1174.7], 2.4, 0.1, 95),
    rumble(d) {
      noise(d, 2.6, 95);
      noise(d, 0.22, 420, { type: 'bandpass', q: 0.7 });
    },
    coin: () => tone(1568 + Math.random() * 420, 0.3, 0.045),
    ignite() {
      noise(1, 0.35, 650, { type: 'bandpass', q: 0.8 });
      tone(196, 1.8, 0.07);
    },
    key: () => arp([523.25, 659.25, 783.99, 1046.5, 1318.5], 2, 0.08, 115),
    pace() {
      noise(0.08, 0.14, 190);
      tone(70, 0.1, 0.03, { wet: false, to: 48 });
    },
    // a footfall on stone, a little brighter for every step up
    foot(i) {
      noise(0.11, 0.5, 240 + 16 * i);
      tone(92 + 3 * i, 0.16, 0.05, { wet: false, to: 60 });
    },
    // the long rise that carries the climb
    ascend: gap => arp([196, 246.94, 293.66, 392, 493.88, 587.33, 783.99], 3.4, 0.1, gap),
    out() {
      noise(0.7, 0.25, 500, { type: 'bandpass', q: 0.6 });
      tone(180, 0.9, 0.12, { wet: false, to: 60 });
    },
  };

  // heard from somewhere else in the pyramid: stone dragged over stone, a drop, a knock twice
  const FAR = [
    () => noise(2.8, 0.1, 110, { wet: true }),
    () => tone(1250, 0.25, 0.018, { to: 720 }),
    () => [0, 380].forEach(ms => setTimeout(() => tone(64, 0.5, 0.07, { to: 40 }), ms)),
  ];

  function soundFarOff() {
    const wait = 7000 + Math.random() * 14000;
    far = setTimeout(() => {
      FAR[(Math.random() * FAR.length) | 0]();
      soundFarOff();
    }, wait);
  }

  return {
    unlock,
    sfx,
    get on() {
      return on;
    },
    get mode() {
      return mode;
    },

    music(m) {
      mode = m;
      if (!rig) return;
      const t = rig.ctx.currentTime;
      rig.music.gain.setTargetAtTime(level(), t, SWELL[m]);
      rig.lowpass.frequency.setTargetAtTime(m == 'travel' ? 380 : 210, t, 0.9);
    },

    // A hushed place: the music draws back, air moves, and now and then something sounds far off.
    hush(v) {
      quiet = v;
      clearTimeout(far);
      if (v) soundFarOff();
      if (!rig) return;
      rig.music.gain.setTargetAtTime(level(), rig.ctx.currentTime, 0.9);
      rig.air.gain.setTargetAtTime(v ? 0.045 : 0, rig.ctx.currentTime, 1.5);
    },

    toggle() {
      on = !on;
      if (rig) rig.master.gain.value = on ? MASTER : 0;
      return on;
    },
  };
}
