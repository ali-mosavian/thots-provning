// The music steps back while there is something to work out and swells while the torch travels or a door opens.
export const MUSIC = { still: 0, solve: .18, calm: .7, travel: 1.9 };

export function createAudio() {
  let c = null, master, echo, mus, lp, nz, air, on = true, mode = 'calm', quiet = false, far = 0;
  const level = () => MUSIC[mode] * (quiet ? .3 : 1);

  function unlock() {
    if (c) return;
    try {
      c = new (window.AudioContext || window.webkitAudioContext)();
      master = c.createGain(); master.gain.value = on ? .9 : 0; master.connect(c.destination);
      const fb = c.createGain(), wet = c.createGain();
      echo = c.createDelay(); echo.delayTime.value = .31; fb.gain.value = .36; wet.gain.value = .45;
      echo.connect(fb); fb.connect(echo); echo.connect(wet); wet.connect(master);
      const dg = c.createGain(); dg.gain.value = .05;
      lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 210;
      [55, 55.4, 82.5, 110.3].forEach((f, i) => { const o = c.createOscillator(); o.type = i < 2 ? 'sawtooth' : 'sine'; o.frequency.value = f; o.connect(lp); o.start(); });
      mus = c.createGain(); mus.gain.value = level(); lp.connect(dg); dg.connect(mus); mus.connect(master);
      const lfo = c.createOscillator(), la = c.createGain(); lfo.frequency.value = .07; la.gain.value = .025; lfo.connect(la); la.connect(dg.gain); lfo.start();
      nz = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
      const ch = nz.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
      // air moving in the shaft: silent until the place is hushed
      const wind = c.createBufferSource(), band = c.createBiquadFilter(), sway = c.createOscillator(), depth = c.createGain();
      wind.buffer = nz; wind.loop = true; band.type = 'bandpass'; band.frequency.value = 300; band.Q.value = .6;
      air = c.createGain(); air.gain.value = 0; sway.frequency.value = .11; depth.gain.value = .012;
      wind.connect(band); band.connect(air); air.connect(master); sway.connect(depth); depth.connect(air.gain); wind.start(); sway.start();
    } catch (e) { c = null; }
  }
  function tone(f, d, v, type = 'sine', wet = true, f2) {
    if (!c) return;
    const o = c.createOscillator(), a = c.createGain(), t = c.currentTime;
    o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(v, t + .012); a.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(a); a.connect(master); if (wet) a.connect(echo); o.start(t); o.stop(t + d + .05);
  }
  function noise(d, v, freq, type = 'lowpass', q = 1, wet = false) {
    if (!c) return;
    const s = c.createBufferSource(), f = c.createBiquadFilter(), a = c.createGain(), t = c.currentTime;
    s.buffer = nz; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q;
    a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(v, t + Math.min(.25, d * .2)); a.gain.setValueAtTime(v, t + d * .6); a.gain.exponentialRampToValueAtTime(.0001, t + d);
    s.connect(f); f.connect(a); a.connect(master); if (wet) a.connect(echo); s.start(t); s.stop(t + d + .05);
  }
  const arp = (fs, d, v, gap) => fs.forEach((f, i) => setTimeout(() => tone(f, d, v - i * .012), i * gap));
  const sfx = {
    carve: () => { noise(.09, .16, 1900, 'bandpass', 2); tone(740, .14, .025); },
    step: () => tone(520, .5, .04),
    wake: () => { noise(2.7, .4, 320, 'bandpass', .6); tone(98, 3, .09, 'sine', true, 392); },
    thud: () => tone(130, .4, .32, 'sine', false, 46),
    // links running over a wheel for d seconds
    chain: d => { noise(d, .5, 150); for (let i = 0; i < d * 13; i++) setTimeout(() => noise(.05, .22, 2300 + 500 * (i % 3), 'bandpass', 7), i * 77); },
    // sand running down a chute for d seconds
    sand: d => { noise(d, .2, 3400, 'bandpass', .6); noise(d, .12, 900, 'bandpass', .8); },
    chime: () => arp([392, 587.3, 784, 1174.7], 2.4, .1, 95),
    rumble: d => { noise(d, 2.6, 95); noise(d, .22, 420, 'bandpass', .7); },
    coin: () => tone(1568 + Math.random() * 420, .3, .045),
    ignite: () => { noise(1, .35, 650, 'bandpass', .8); tone(196, 1.8, .07); },
    key: () => arp([523.25, 659.25, 783.99, 1046.5, 1318.5], 2, .08, 115),
    pace: () => { noise(.08, .14, 190); tone(70, .1, .03, 'sine', false, 48); },
    // a footfall on stone, a little brighter for every step up
    foot: i => { noise(.11, .5, 240 + 16 * i); tone(92 + 3 * i, .16, .05, 'sine', false, 60); },
    // the long rise that carries the climb
    ascend: gap => arp([196, 246.94, 293.66, 392, 493.88, 587.33, 783.99], 3.4, .1, gap),
    out: () => { noise(.7, .25, 500, 'bandpass', .6); tone(180, .9, .12, 'sine', false, 60); },
  };
  // heard from somewhere else in the pyramid: stone dragged over stone, a drop, a knock twice
  const FAR = [
    () => noise(2.8, .1, 110, 'lowpass', 1, true),
    () => tone(1250, .25, .018, 'sine', true, 720),
    () => [0, 380].forEach(ms => setTimeout(() => tone(64, .5, .07, 'sine', true, 40), ms)),
  ];
  return {
    unlock, sfx,
    get on() { return on; },
    get mode() { return mode; },
    music(m) {
      mode = m;
      if (!c) return;
      const t = c.currentTime;
      mus.gain.setTargetAtTime(level(), t, m == 'still' ? .12 : m == 'solve' ? .45 : .9);
      lp.frequency.setTargetAtTime(m == 'travel' ? 380 : 210, t, .9);
    },
    // A hushed place: the music draws back, air moves, and now and then something sounds far off.
    hush(v) {
      quiet = v; clearTimeout(far);
      const again = () => { far = setTimeout(() => { FAR[Math.random() * FAR.length | 0](); again(); }, 7000 + Math.random() * 14000); };
      if (v) again();
      if (!c) return;
      mus.gain.setTargetAtTime(level(), c.currentTime, .9); air.gain.setTargetAtTime(v ? .045 : 0, c.currentTime, 1.5);
    },
    toggle() { on = !on; if (master) master.gain.value = on ? .9 : 0; return on; },
  };
}
