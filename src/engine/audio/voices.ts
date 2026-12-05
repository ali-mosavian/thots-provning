import type { Rig } from './rig.ts';

const SILENT = 0.0001; // an exponential ramp cannot start from or end at zero
const TAIL = 0.05;

export interface ToneOptions {
  type?: OscillatorType;
  /** heard in the echo too */
  wet?: boolean;
  /** the pitch it slides to */
  to?: number;
}

export function playTone(
  rig: Rig,
  hz: number,
  seconds: number,
  volume: number,
  options: ToneOptions = {},
): void {
  const { type = 'sine', wet = true, to } = options;
  const { ctx } = rig;
  const o = ctx.createOscillator();
  const a = ctx.createGain();
  const t = ctx.currentTime;

  o.type = type;
  o.frequency.setValueAtTime(hz, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + seconds);

  a.gain.setValueAtTime(SILENT, t);
  a.gain.exponentialRampToValueAtTime(volume, t + 0.012);
  a.gain.exponentialRampToValueAtTime(SILENT, t + seconds);

  o.connect(a);
  a.connect(rig.master);
  if (wet) a.connect(rig.echo);
  o.start(t);
  o.stop(t + seconds + TAIL);
}

export interface NoiseOptions {
  type?: BiquadFilterType;
  q?: number;
  wet?: boolean;
}

export function playNoise(
  rig: Rig,
  seconds: number,
  volume: number,
  hz: number,
  options: NoiseOptions = {},
): void {
  const { type = 'lowpass', q = 1, wet = false } = options;
  const { ctx } = rig;
  const s = ctx.createBufferSource();
  const f = ctx.createBiquadFilter();
  const a = ctx.createGain();
  const t = ctx.currentTime;

  s.buffer = rig.noise;
  s.loop = true;
  f.type = type;
  f.frequency.value = hz;
  f.Q.value = q;

  a.gain.setValueAtTime(SILENT, t);
  a.gain.exponentialRampToValueAtTime(volume, t + Math.min(0.25, seconds * 0.2));
  a.gain.setValueAtTime(volume, t + seconds * 0.6);
  a.gain.exponentialRampToValueAtTime(SILENT, t + seconds);

  s.connect(f);
  f.connect(a);
  a.connect(rig.master);
  if (wet) a.connect(rig.echo);
  s.start(t);
  s.stop(t + seconds + TAIL);
}
