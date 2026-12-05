// The standing parts of the sound: what every voice plays into, and what sounds all the time.
export interface Rig {
  ctx: AudioContext;
  master: GainNode;
  echo: DelayNode;
  music: GainNode;
  lowpass: BiquadFilterNode;
  noise: AudioBuffer;
  air: GainNode;
}

export const MASTER = 0.9;

type Legacy = Window & { webkitAudioContext?: typeof AudioContext };

/** Throws where the browser has no sound. */
export function createRig(on: boolean, musicLevel: number): Rig {
  const ctx = new (window.AudioContext || (window as Legacy).webkitAudioContext)();

  const master = ctx.createGain();
  master.gain.value = on ? MASTER : 0;
  master.connect(ctx.destination);

  const echo = echoInto(ctx, master);
  const { music, lowpass } = drone(ctx, master, musicLevel);
  const noise = whiteNoise(ctx);
  const air = shaftAir(ctx, noise, master);

  return { ctx, master, echo, music, lowpass, noise, air };
}

function echoInto(ctx: AudioContext, master: GainNode): DelayNode {
  const feedback = ctx.createGain();
  const wet = ctx.createGain();
  const echo = ctx.createDelay();
  echo.delayTime.value = 0.31;
  feedback.gain.value = 0.36;
  wet.gain.value = 0.45;

  echo.connect(feedback);
  feedback.connect(echo);
  echo.connect(wet);
  wet.connect(master);
  return echo;
}

// four low oscillators through a filter, their level swaying slowly
function drone(ctx: AudioContext, master: GainNode, level: number) {
  const body = ctx.createGain();
  body.gain.value = 0.05;

  const lowpass = ctx.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.value = 210;

  [55, 55.4, 82.5, 110.3].forEach((f, i) => {
    const o = ctx.createOscillator();
    o.type = i < 2 ? 'sawtooth' : 'sine';
    o.frequency.value = f;
    o.connect(lowpass);
    o.start();
  });

  const music = ctx.createGain();
  music.gain.value = level;
  lowpass.connect(body);
  body.connect(music);
  music.connect(master);

  const sway = ctx.createOscillator();
  const depth = ctx.createGain();
  sway.frequency.value = 0.07;
  depth.gain.value = 0.025;
  sway.connect(depth);
  depth.connect(body.gain);
  sway.start();

  return { music, lowpass };
}

function whiteNoise(ctx: AudioContext): AudioBuffer {
  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  return noise;
}

// air moving in the shaft: silent until the place is hushed
function shaftAir(ctx: AudioContext, noise: AudioBuffer, master: GainNode): GainNode {
  const wind = ctx.createBufferSource();
  const band = ctx.createBiquadFilter();
  const sway = ctx.createOscillator();
  const depth = ctx.createGain();

  wind.buffer = noise;
  wind.loop = true;
  band.type = 'bandpass';
  band.frequency.value = 300;
  band.Q.value = 0.6;

  const air = ctx.createGain();
  air.gain.value = 0;
  sway.frequency.value = 0.11;
  depth.gain.value = 0.012;

  wind.connect(band);
  band.connect(air);
  air.connect(master);
  sway.connect(depth);
  depth.connect(air.gain);
  wind.start();
  sway.start();
  return air;
}
