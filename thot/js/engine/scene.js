// The corridor: a pyramid passage in cross-section, lit only by the torch. It draws its own state
// and knows nothing about tasks, sound or rules. World units; the wall carving is centred on WALLX.
import { clamp } from './clock.js';
import { numerals } from './numerals.js';
import { HALLS, rgb } from './halls.js';

export const WALLX = 580;
const FLOOR = 150, CEIL = -150, BEAK = [26, 24], EYE = [127, -52];
const STEP = { w: 46, h: 32, n: 18 }, LANDING = 540;   // the flight beyond the gate, and the landing it ends on
const STRIDE = 112;   // one step on level ground
const PACE = 290;   // units walked in a second: one unit is about a centimetre
const APART = 900;   // from one obstacle to the next: room for each to be a place of its own
// What can stand in the way. pit: the length of the chasm that begins behind the obstacle's signs. lift: it rides in a shaft.
// stones: how many rise out of the pit to be crossed on.
const KINDS = { door: {}, bars: {}, scroll: {}, sun: {}, grain: {}, bridge: { pit: 340 }, balance: { pit: 380 }, ferry: { pit: 520 }, stones: { pit: 420, stones: 3 }, lift: { lift: true } };
// The kinds with no block of their own standing in the passage.
const FLAT = new Set(['bridge', 'lift', 'ferry', 'balance']);
// How a block gives way: `gap` is the opening it leaves, top to bottom, and `seal` where its mark is now. A door lifts;
// the grain drains away under it, the sun gate parts in the middle, and the papyrus rolls up to its seal and carries it along.
const MOVES = {
  grain: { gap: d => [CEIL, CEIL + d.o * 300], seal: d => -4 + d.o * 300 },
  sun: { gap: d => [-150 * d.o, 150 * d.o], seal: d => -84 - 150 * d.o },
  scroll: { seal: d => Math.min(-4, FLOOR - d.o * 300 - 48) },
};
const gap = d => MOVES[d.kind]?.gap?.(d) ?? [FLOOR - d.o * 300, FLOOR], sealY = d => MOVES[d.kind]?.seal(d) ?? -4 - d.o * 300;
const BAY = 280;   // the least wall a hall needs to stand something against
const MIRROR = [-135, 78];   // the mirror of a sun gate, from the gate and from the ceiling
const ABYSS = { bridge: '#0c4a54', stones: '#b5330b', ferry: '#0c4a54', balance: '#141a5c' };
// The plan of a corridor: one obstacle for every name in `way`, then the gate and the flight of stairs. Both scenes build from it.
// o: 0 shut, 1 open. pour: what runs or turns before it opens. ride: how far its boat has carried the player. at: where the signs stand, always on the player's side of a pit.
// A shaft is SHAFT.w wide, and each lift in it ends one landing, SHAFT.drop, below the last. Lifts named one after another share a shaft.
export const SHAFT = { w: 560, drop: 340 };
// `dark` leaves the wall torches dead: `fire` is how far those at an obstacle burn. `numbers` is what its signs say, once known.
// `depth` is how far below the first stretch of passage an obstacle stands; `ground(x)` is that for the floor at x, now.
export function plan(way, { dark = false } = {}) {
  const fire = +!dark, shafts = [];
  let x = 1500 - APART, depth = 0, shaft = null;
  const doors = way.map((kind, i) => {
    const k = KINDS[kind];
    if (!k) throw new Error(`Okänt hinder i banan: ${kind}`);
    if (!k.lift) shaft = null;
    if (!shaft) x += APART;
    if (k.lift && !shaft) shafts.push(shaft = { from: x + 20 - SHAFT.w, to: x + 20, top: depth, lifts: [] });
    const pit = k.pit ? { from: x - 20, to: x - 20 + k.pit } : null;
    const d = { kind, x, w: 84, o: 0, seal: 0, gold: 0, fire, numbers: null, pour: 0, ride: 0, n: i % 5 + 1, pit, at: pit ? pit.from : x, depth, stones: Array.from({ length: k.stones ?? 0 }, (_, j) => pit.from + k.pit * (j + 1) / (k.stones + 1)) };
    if (shaft) { shaft.lifts.push(d); depth += SHAFT.drop; }
    return d;
  });
  const gate = { kind: 'gate', x: (doors.at(-1)?.x ?? 600) + APART, w: 130, o: 0, seal: 0, gold: 0, ink: 0, fire, depth };
  gate.at = gate.x;
  const foot = gate.x + 130, head = foot + STEP.n * STEP.w, up = STEP.n * STEP.h;
  // where the lift of a shaft is now, and the level stretches of passage between the shafts
  const sunk = s => s.top + s.lifts.reduce((a, d) => a + d.o, 0) * SHAFT.drop, bottom = s => s.top + s.lifts.length * SHAFT.drop;
  const ground = x => { let g = 0; for (const s of shafts) { if (x < s.from) break; g = x < s.to ? sunk(s) : bottom(s); } return g; };
  const stretches = [-1e5, ...shafts.map(s => s.to)].map((from, i) => ({ from, to: shafts[i]?.from ?? 1e5, depth: i ? bottom(shafts[i - 1]) : 0 }));
  return { doors, gate, shafts, stretches, ground, sunk, flight: { foot, head, up, steps: STEP.n, door: { x: head + LANDING - 150, y: -10 - up } } };
}
const rnd = (a, b) => a + Math.random() * (b - a);
const hash = (i, j) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };

function glyph(c, i, x, y, s) {
  c.beginPath();
  const m = (a, b) => c.moveTo(x + a * s, y + b * s), l = (a, b) => c.lineTo(x + a * s, y + b * s), q = (a, b, d, e) => c.quadraticCurveTo(x + a * s, y + b * s, x + d * s, y + e * s);
  const o = (a, b, r) => { c.moveTo(x + (a + r) * s, y + b * s); c.arc(x + a * s, y + b * s, r * s, 0, 6.3); };
  switch (i % 8) {
    case 0: m(-1, 0); q(0, -.95, 1, 0); q(0, .95, -1, 0); o(0, 0, .27); m(.15, .55); q(.5, 1.05, .95, .8); break;
    case 1: o(0, -.5, .36); m(0, -.14); l(0, 1); m(-.6, .2); l(.6, .2); break;
    case 2: m(-1, -.3); l(-.5, .1); l(0, -.3); l(.5, .1); l(1, -.3); m(-1, .35); l(-.5, .75); l(0, .35); l(.5, .75); l(1, .35); break;
    case 3: o(0, 0, .75); o(0, 0, .14); break;
    case 4: m(0, 1); l(0, -1); q(.95, -.6, .1, .25); break;
    case 5: m(-.9, .8); l(0, -.8); l(.9, .8); l(-.9, .8); m(-.38, .1); l(.38, .1); break;
    case 6: m(-.8, .8); l(-.8, -.8); l(.8, -.8); l(.8, .8); m(-.25, .8); l(-.25, 0); l(.25, 0); l(.25, .8); break;
    case 7: m(-.9, .5); q(-.5, -.95, 0, 0); q(.5, .95, .9, -.5); break;
  }
  c.stroke();
}
// Thot in profile, facing the sum: crown and beak, throat, neck, back of the wig, then the wig's bands. Points are relative to the panel centre.
const IBIS = (() => {
  const cub = (p, a, b, c) => { const o = []; for (let i = 1; i <= 16; i++) { const t = i / 16, u = 1 - t; o.push([u * u * u * p[0] + 3 * u * u * t * a[0] + 3 * u * t * t * b[0] + t * t * t * c[0], u * u * u * p[1] + 3 * u * u * t * a[1] + 3 * u * t * t * b[1] + t * t * t * c[1]]); } return o; };
  const path = (...q) => { let pts = [q[0]]; for (let i = 1; i < q.length; i += 3) pts = pts.concat(cub(pts[pts.length - 1], q[i], q[i + 1], q[i + 2])); return pts; };
  const st = [path([152, -50], [152, -66], [140, -74], [128, -74], [116, -74], [106, -66], [104, -56], [84, -52], [48, -30], [26, 24]),
    path([26, 24], [52, -12], [80, -34], [108, -36]), path([108, -36], [116, -14], [104, 24], [100, 80]), path([152, -50], [164, -24], [170, 30], [172, 80])];
  for (let i = 0; i < 5; i++) { const t = i / 4, y = -16 + i * 21, xf = 112 - 10 * t, xb = 161 + 9 * t; st.push(path([xf, y], [xf + 16, y + 9], [xb - 16, y + 11], [xb, y + 4])); }
  return st;
})();
function ibis(c, p) {
  const tips = [];
  c.beginPath();
  IBIS.forEach((st, i) => {
    const q = clamp(p * 1.5 - i * .06); if (q <= 0) return;
    const n = Math.max(1, Math.round(q * (st.length - 1)));
    c.moveTo(WALLX + st[0][0], st[0][1]); for (let j = 1; j <= n; j++) c.lineTo(WALLX + st[j][0], st[j][1]);
    if (q < 1) tips.push(st[n]);
  });
  c.stroke();
  return tips;
}
function ibisEye(c, open) {
  const x = WALLX + EYE[0], y = EYE[1], h = 9 * Math.max(open, .08);
  c.beginPath(); c.moveTo(x - 11, y); c.quadraticCurveTo(x, y - h, x + 11, y); c.quadraticCurveTo(x, y + h, x - 11, y);
  if (open > .3) { c.moveTo(x + 3.4 * open, y); c.arc(x, y, 3.4 * open, 0, 6.3); }
  c.stroke();
}
// a door carries its number as strokes, the gate carries the key
function sealMark(c, d, x, y, r) {
  c.beginPath(); c.arc(x, y, r, 0, 6.3); c.moveTo(x + r * .74, y); c.arc(x, y, r * .74, 0, 6.3);
  if (d.n) for (let i = 0; i < d.n; i++) { const px = x + (i - (d.n - 1) / 2) * r * .26; c.moveTo(px, y - r * .4); c.lineTo(px, y + r * .4); }
  else { c.moveTo(x + r * .26, y - r * .18); c.arc(x, y - r * .18, r * .26, 0, 6.3); c.moveTo(x, y + r * .08); c.lineTo(x, y + r * .5); c.moveTo(x, y + r * .3); c.lineTo(x + r * .18, y + r * .3); }
  c.stroke();
}

// the winged sun over the doorway to the next floor
function sunDisc(c, x, y, r) {
  c.beginPath(); c.arc(x, y, r, 0, 6.3);
  for (const s of [-1, 1]) { c.moveTo(x + s * (r + 3), y); c.quadraticCurveTo(x + s * (r + 22), y - 7, x + s * (r + 42), y + 3); c.moveTo(x + s * (r + 3), y + 3); c.quadraticCurveTo(x + s * (r + 18), y + 2, x + s * (r + 30), y + 7); }
  c.stroke();
}

// the carvings and measures are shared with the three-dimensional scene
export { FLOOR, CEIL, BEAK, EYE, STEP, LANDING, STRIDE, PACE, hash, glyph, ibis, ibisEye, sealMark, sunDisc };

export function createScene({ stage, canvas, clock, calm }) {
  const g = canvas.getContext('2d'), L = document.createElement('canvas'), lg = L.getContext('2d'), hooks = [];
  let W = 0, H = 0, DPR = 1, S = 1, shake = 0, shx = 0, shy = 0, torches = 3, awake = false;
  let torch = { lit: .13 }, cam, ct, doors, gate, fx, beam, dust, embers, grit, fly, flight, shafts, stretches, ground, sunk;
  let hall = HALLS.sealed, above = hall, bays = [], view = [0, 0];
  const sx = x => W / 2 + (x - cam.x) * S * cam.z, sy = y => H * .45 + (y - cam.y) * S * cam.z;
  const blocks = () => [...doors, gate];
  // Where an obstacle's numbers are carved in the wall, and where a dark chamber's wall torches hang: [x, the obstacle they burn for].
  let dark = false;
  const TABLET = [-270, -42], said = () => doors.filter(d => d.numbers);
  const holders = () => dark ? [[170, blocks()[0], 0], ...blocks().map(d => [d.at - 385, d, d.depth])] : [];
  // Each level stretch of passage is drawn in its own frame, as far down as it lies; fn gets the part of x0..x1 that is in it.
  const level = (c, x0, x1, fn) => { for (const p of stretches) { const a = Math.max(x0, p.from), b = Math.min(x1, p.to); if (a >= b) continue; c.save(); c.beginPath(); c.rect(a, -1e5, b - a, 2e5); c.clip(); c.translate(0, p.depth); fn(a, b, p.depth); c.restore(); } };
  // The blocks seen from the side: at the stones the signs are on a thin slab at the brink, and a bridge is drawn with its pit.
  const upright = () => blocks().filter(b => !FLAT.has(b.kind)).map(b => b.pit ? { ...b, x: b.at + 13, w: 26 } : b);
  // how far the passage has climbed above the corridor floor at x
  const rise = x => clamp((x - flight.foot) / STEP.w, 0, STEP.n) * STEP.h;

  // The free stretches of wall between Thot's carving, the obstacles with their tablets, the shafts and the stairs, in bays.
  function layBays() {
    const taken = [[WALLX - 220, WALLX + 220], ...doors.map(d => [d.at - 410, (d.pit?.to ?? d.x) + 75]), ...shafts.map(s => [s.from - 30, s.to + 30]), [gate.x - 410, 1e6]].sort((a, b) => a[0] - b[0]);
    const out = []; let x = -700;
    for (const [a, b] of taken) { const len = a - x, n = Math.floor(len / BAY); for (let j = 0; j < n; j++) out.push({ x: x + len * (j + .5) / n, w: len / n, i: out.length }); x = Math.max(x, b); }
    return out;
  }
  const inBays = (c, fn) => level(c, view[0], view[1], (a, b) => { for (const bay of bays) if (bay.x + bay.w / 2 > a && bay.x - bay.w / 2 < b) fn(bay); });
  // A corridor is the wall carving, one obstacle for every name in `way`, and the gate to the stairs.
  // mood: `dark` for dead torches, `hall` for the look of the floor and `above` for that of the floor the stairs lead to.
  function build(way, mood = {}) {
    dark = !!mood.dark; hall = HALLS[mood.hall] ?? HALLS.sealed; above = HALLS[mood.above] ?? hall;
    torch = { x: 110, y: 34, lit: torch.lit, vx: 0, px: 110, lift: 0 };
    cam = { x: 250, y: -10, z: 1 }; ct = { x: 250, y: -10, z: 1, follow: false };
    ({ doors, gate, flight, shafts, stretches, ground, sunk } = plan(way, mood));
    bays = layBays();
    // summit: light from the next floor; veil: that light filling the view; dusk: the veil turning to night
    fx = { scribe: awake ? .2 : 0, wall: 0, beyond: 0, trace: +awake, eye: +awake, summit: 0, veil: 0, dusk: 0 };
    beam = { a: 0, el: null, x: 0, y: 0 };
    embers = []; grit = []; fly = [];
    dust = Array.from({ length: Math.round((gate.x + 2000) / 30) }, () => ({ x: rnd(-400, flight.door.x + 200), y: rnd(-140, 140), p: Math.random() * 7, s: .7 + Math.random() * 1.5 }));
  }
  function resize() {
    const r = stage.getBoundingClientRect();
    DPR = Math.min(2, window.devicePixelRatio || 1); W = r.width; H = r.height;
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR); L.width = Math.ceil(W / 2); L.height = Math.ceil(H / 2);
    S = clamp(H / 700, .62, 1.3);
  }

  // laid blocks in the hall's courses; k darkens them
  function courses(xa, xb, ya, yb, k = 1) {
    const h = hall.course, len = hall.brick;
    for (let j = Math.floor(ya / h); j * h < yb; j++) {
      const y = j * h, off = ((j + 1) & 1) * len / 2;
      for (let i = Math.floor((xa - off) / len); i * len + off < xb; i++) { const v = (.9 + .2 * hash(i, j + 3)) * k; g.fillStyle = rgb(hall.stone, v); g.fillRect(i * len + off + 1, y + 1, len - 2, h - 2); g.fillStyle = `rgba(255,240,210,${.16 * k})`; g.fillRect(i * len + off + 1, y + 1, len - 2, 1.4); }
    }
  }
  // Beyond the gate the passage climbs: steps under a stepped ceiling, a landing, and the doorway to the next floor.
  function drawStairs(x0, x1, y0, y1) {
    const { foot, head, up, door } = flight, xa = Math.max(x0, foot);
    if (x1 < foot) return;
    const columns = fn => { for (let k = 0; k < STEP.n; k++) fn(foot + k * STEP.w, (k + 1) * STEP.h, STEP.w + .5); fn(head, up, LANDING); };
    const within = (shape, paint) => { g.save(); g.beginPath(); columns(shape); g.clip(); paint(); g.restore(); };
    g.fillStyle = hall.rock; g.fillRect(foot, y0, x1 - foot, y1 - y0);
    within((x, h, w) => g.rect(x, CEIL - h, w, 300), () => { g.fillStyle = hall.mortar; g.fillRect(xa, y0, x1 - xa, y1 - y0); courses(xa, x1, Math.max(y0, CEIL - up), Math.min(y1, FLOOR)); });
    within((x, h, w) => g.rect(x, FLOOR - h, w, h + 16), () => { g.fillStyle = '#33291f'; g.fillRect(xa, y0, x1 - xa, y1 - y0); courses(xa, x1, Math.max(y0, FLOOR - up), Math.min(y1, FLOOR + 16), .55); });
    columns((x, h, w) => {
      g.fillStyle = '#cdb68c'; g.fillRect(x, FLOOR - h, w, 5); g.fillStyle = '#7c6a4e'; g.fillRect(x, FLOOR - h + 5, w, 9);
      g.fillStyle = '#4f4032'; g.fillRect(x, CEIL - h - 14, w, 14); g.fillStyle = 'rgba(16,8,4,.32)'; g.fillRect(x, CEIL - h, w, 24);
    });
    const fy = FLOOR - up;
    g.fillStyle = rgb(above.glow); g.fillRect(door.x - 56, fy - 224, 112, 224);
    g.fillStyle = '#8d7757'; g.fillRect(door.x - 78, fy - 246, 22, 246); g.fillRect(door.x + 56, fy - 246, 22, 246); g.fillRect(door.x - 94, fy - 268, 188, 24);
    g.fillStyle = 'rgba(24,14,6,.4)'; g.fillRect(door.x - 56, fy - 224, 7, 224); g.fillRect(door.x - 56, fy - 224, 112, 7);
    g.strokeStyle = 'rgba(62,44,24,.7)'; g.lineWidth = 2; g.lineCap = 'round'; sunDisc(g, door.x, fy - 257, 7);
  }

  const stoneFace = (d, y0 = CEIL, h = 300, cols = ['#b7a17b', '#9f8967', '#77654a']) => {
    const gr = g.createLinearGradient(d.x - d.w / 2, 0, d.x + d.w / 2, 0); gr.addColorStop(0, cols[0]); gr.addColorStop(.45, cols[1]); gr.addColorStop(1, cols[2]);
    g.fillStyle = gr; g.fillRect(d.x - d.w / 2, y0, d.w, h);
  };
  // The face of each kind of block, drawn in its slot. Any kind not named here is a slab of stone that lifts.
  const FACES = {
    door(d) {
      g.translate(0, -d.o * 300); stoneFace(d);
      g.strokeStyle = 'rgba(50,34,18,.5)'; g.lineWidth = 1.6; g.beginPath(); for (const y of [-120, -112, 112, 120]) { g.moveTo(d.x - d.w / 2, y); g.lineTo(d.x + d.w / 2, y); } g.stroke();
      if (d === gate) { g.strokeStyle = 'rgba(44,30,16,.7)'; g.strokeRect(d.x - 50, -98, 100, 196); g.strokeRect(d.x - 42, -90, 84, 180); }
    },
    bars(d) {
      const x0 = d.x - d.w / 2; g.translate(0, -d.o * 300);
      for (let i = 0; i < 5; i++) { const x = x0 + 6 + i * (d.w - 20) / 4; g.fillStyle = '#4b3b2a'; g.fillRect(x, CEIL, 8, 290); g.fillStyle = 'rgba(255,225,170,.3)'; g.fillRect(x, CEIL, 2, 290); g.fillStyle = '#4b3b2a'; g.beginPath(); g.moveTo(x, FLOOR - 10); g.lineTo(x + 4, FLOOR); g.lineTo(x + 8, FLOOR - 10); g.fill(); }
      g.fillStyle = '#5d4a33'; for (const y of [-122, -9, 100]) g.fillRect(x0, y, d.w, 10);
    },
    scroll(d) {
      const x0 = d.x - d.w / 2, yb = FLOOR - d.o * 300, r = 7 + 6 * d.o;
      g.save(); g.beginPath(); g.rect(x0, CEIL, d.w, yb - CEIL); g.clip();
      g.fillStyle = '#dcc892'; g.fillRect(x0, CEIL, d.w, 300);
      g.strokeStyle = 'rgba(120,90,40,.2)'; g.lineWidth = 1; g.beginPath(); for (let y = CEIL + 6; y < FLOOR; y += 9) { g.moveTo(x0, y); g.lineTo(x0 + d.w, y); } g.stroke();
      g.strokeStyle = '#a8442a'; g.lineWidth = 1.6; g.strokeRect(x0 + 5, CEIL + 7, d.w - 10, 286);
      g.strokeStyle = 'rgba(70,40,20,.75)';
      for (let j = 0; j < 7; j++) if (j != 3) for (let i = 0; i < 3; i++) glyph(g, (hash(i + d.n * 7, j) * 8) | 0, x0 + 16 + i * 26, CEIL + 30 + j * 40, 8);
      g.restore();
      g.fillStyle = '#c9b27c'; g.fillRect(x0, yb - 2 * r, d.w, 2 * r); g.fillStyle = 'rgba(255,240,200,.35)'; g.fillRect(x0, yb - 2 * r, d.w, 2); g.fillStyle = 'rgba(60,36,14,.4)'; g.fillRect(x0, yb - 3, d.w, 3);
    },
    sun(d) {
      const x0 = d.x - d.w / 2;
      for (const s of [-1, 1]) {
        g.save(); g.translate(0, s * 150 * d.o); g.beginPath(); g.rect(x0, s < 0 ? CEIL : 0, d.w, 150); g.clip();
        stoneFace(d, CEIL, 300, ['#e0bd68', '#c79c45', '#94702c']);
        g.fillStyle = '#f6dc8e'; g.beginPath(); g.arc(d.x, 0, 22, 0, 6.3); g.fill();
        g.strokeStyle = 'rgba(90,60,14,.6)'; g.lineWidth = 2; g.beginPath();
        for (let a = 0; a < 12; a++) { const u = a * Math.PI / 6 + .26, p = Math.cos(u), q = Math.sin(u); g.moveTo(d.x + 27 * p, 27 * q); g.lineTo(d.x + 36 * p, 36 * q); }
        g.stroke(); g.fillStyle = 'rgba(40,24,6,.55)'; g.fillRect(x0, s < 0 ? -2 : 0, d.w, 2);
        g.restore();
      }
    },
    grain(d) {
      const x0 = d.x - d.w / 2, top = CEIL + d.o * 300;
      g.fillStyle = '#2e2118'; g.fillRect(x0, CEIL, d.w, 300);
      g.fillStyle = '#d2a94f'; g.beginPath(); g.moveTo(x0, FLOOR); g.lineTo(x0, top); g.quadraticCurveTo(d.x, top + 46 * Math.sin(Math.PI * d.o), x0 + d.w, top); g.lineTo(x0 + d.w, FLOOR); g.fill();
      for (let i = 0; i < 90; i++) { const y = top + 14 + 290 * hash(i, d.n); if (y > FLOOR) continue; g.fillStyle = i % 2 ? '#edcf85' : '#a8802f'; g.fillRect(x0 + 3 + (d.w - 8) * hash(d.n + 9, i), y, 2.4, 2.4); }
    },
  };
  // the mirror of a sun gate: where it hangs, and where the light it throws lands now
  const mirror = d => { const mx = d.x + MIRROR[0], my = CEIL + MIRROR[1] + d.depth, u = d.pour * d.pour * (3 - 2 * d.pour); return { mx, my, tx: mx + 24 + (d.x - d.w / 2 - 4 - mx - 24) * u, ty: d.depth + FLOOR * (1 - u) }; };
  const suns = () => doors.filter(d => d.kind == 'sun');
  // A reed boat on the water of its pit, under the rope it is drawn along. It waits across and comes when the way is won.
  function drawFerry(d, t) {
    const { from, to } = d.pit, near = from + 92, far = to - 92, bx = far + (near - far) * d.o + (far - near) * d.ride, wy = FLOOR + 30, sag = 30 - 22 * d.o;
    const water = g.createLinearGradient(0, wy, 0, wy + 300); water.addColorStop(0, '#2c9299'); water.addColorStop(1, '#08303c');
    g.fillStyle = water; g.fillRect(from, wy, to - from, 350);
    g.fillStyle = '#5a3d22'; g.fillRect(from - 30, FLOOR - 104, 8, 104); g.fillRect(to + 22, FLOOR - 104, 8, 104);
    g.strokeStyle = '#e6d7a8'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(from - 26, FLOOR - 98); g.quadraticCurveTo((from + to) / 2, FLOOR - 98 + 2 * sag, to + 26, FLOOR - 98); g.stroke();
    g.fillStyle = '#e6d7a8'; for (let j = 1; j < 12; j++) { const u = j / 12, v = 1 - u; g.beginPath(); g.arc(from - 26 + (to - from + 52) * u, FLOOR - 98 + 4 * sag * u * v, 3, 0, 6.3); g.fill(); }
    g.save(); g.translate(bx, wy + Math.sin(t * 1.6 + d.x) * 2.5);
    g.fillStyle = '#c9a85a'; g.beginPath(); g.moveTo(-96, -86); g.quadraticCurveTo(-74, -30, -50, -30); g.lineTo(50, -30); g.quadraticCurveTo(74, -30, 96, -86); g.quadraticCurveTo(92, 4, 44, 10); g.lineTo(-44, 10); g.quadraticCurveTo(-92, 4, -96, -86); g.fill();
    g.fillStyle = 'rgba(255,240,200,.3)'; g.fillRect(-50, -30, 100, 2.5);
    g.strokeStyle = '#8a6a2c'; g.lineWidth = 2.2; g.beginPath(); for (const x of [-78, -56, -28, 0, 28, 56, 78]) { const up = Math.max(0, Math.abs(x) - 50) * 1.3; g.moveTo(x, -30 - up); g.lineTo(x, 8 - Math.abs(x) * .08); } g.stroke();
    g.restore();
    g.fillStyle = 'rgba(44,146,153,.7)'; g.fillRect(from, wy - 1, to - from, 12);
    g.fillStyle = 'rgba(214,246,240,.4)'; for (let j = 0; j < 8; j++) g.fillRect(from + (j * 83 + t * 14) % (to - from - 24), wy + 2 + (j % 3) * 6, 22, 1.5);
  }
  // A balance over its pit: the heart weighs the near pan down until weights fall in the far one, and then the beam is the way over.
  function drawBalance(d) {
    const { from, to } = d.pit, cx = (from + to) / 2, half = (to - from) / 2 + 6, a = (1 - d.o) * .34, arm = half - 40;
    g.fillStyle = '#343a63'; g.fillRect(cx - 15, FLOOR + 30, 30, 360);
    g.fillStyle = '#d8a94a'; g.beginPath(); g.moveTo(cx - 24, FLOOR + 36); g.lineTo(cx, FLOOR + 6); g.lineTo(cx + 24, FLOOR + 36); g.fill();
    for (const s of [-1, 1]) {
      const px = cx + s * arm * Math.cos(a), py = FLOOR + 14 - s * arm * Math.sin(a);
      g.strokeStyle = 'rgba(216,169,74,.85)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(px - 24, py + 76); g.lineTo(px, py); g.lineTo(px + 24, py + 76); g.stroke();
      g.fillStyle = '#d8a94a'; g.beginPath(); g.arc(px, py + 76, 26, 0, Math.PI); g.fill();
      if (s < 0) { g.fillStyle = '#b5452c'; g.beginPath(); g.arc(px, py + 64, 13, 0, 6.3); g.fill(); }
      else { g.fillStyle = '#8d7757'; for (let j = 0; j < 3; j++) if (d.pour * 3 > j) g.fillRect(px - 19 + j * 13, py + 62, 11, 14); g.fillStyle = '#f4f0e2'; g.beginPath(); g.ellipse(px + 4, py + 50, 4, 13, .35, 0, 6.3); g.fill(); }
    }
    g.save(); g.translate(cx, FLOOR + 8); g.rotate(-a);
    g.fillStyle = '#b39b74'; g.fillRect(-half, -8, 2 * half, 14); g.fillStyle = '#d8a94a'; g.fillRect(-half, -8, 2 * half, 3); g.fillStyle = '#7c6a4e'; g.fillRect(-half, 6, 2 * half, 4);
    g.restore();
  }

  function drawPassage(x0, x1, y0, y1, t) {
    // the rock around the passage
    g.fillStyle = hall.rock; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    g.strokeStyle = hall.seam; g.lineWidth = 1.6; g.beginPath();
    for (let r = 0; r < 8; r++) for (const s of [-1, 1]) {
      const y = s < 0 ? CEIL - 14 - r * 96 : FLOOR + 16 + r * 96; if (y < y0 - 100 || y > y1 + 100) continue;
      g.moveTo(x0, y); g.lineTo(x1, y);
      for (let i = Math.floor(x0 / 190) - 1; i * 190 < x1; i++) { const x = i * 190 + (r % 2) * 95; g.moveTo(x, y); g.lineTo(x, y + s * 96); }
    }
    g.stroke();
    // back wall of laid blocks
    g.fillStyle = hall.mortar; g.fillRect(x0, CEIL, x1 - x0, 300);
    courses(x0, x1, CEIL + 50, FLOOR - 50);
    // frieze of signs
    g.fillStyle = hall.frieze; g.fillRect(x0, CEIL, x1 - x0, 50); g.fillStyle = hall.edge; g.fillRect(x0, CEIL + 46, x1 - x0, 2.5); g.fillRect(x0, CEIL + 5, x1 - x0, 1.5);
    g.lineWidth = 2; g.lineCap = 'round'; g.lineJoin = 'round';
    for (let i = Math.floor(x0 / 58); i * 58 < x1; i++) {
      const x = i * 58 + 29;
      g.strokeStyle = 'rgba(255,236,200,.22)'; hall.sign(g, i, x + .8, CEIL + 26.8, kit); g.strokeStyle = hall.ink; hall.sign(g, i, x, CEIL + 26, kit);
    }
    // plinth with a band of the hall's colour
    for (let i = Math.floor(x0 / 150); i * 150 < x1; i++) { g.fillStyle = rgb(hall.plinth, .9 + .2 * hash(i, 5)); g.fillRect(i * 150 + 1, 101, 148, 49); }
    g.fillStyle = hall.band; g.fillRect(x0, 104, x1 - x0, 6); g.fillStyle = hall.trim; g.fillRect(x0, 112.5, x1 - x0, 1.5);
    for (const bay of bays) if (bay.x + bay.w / 2 > x0 && bay.x - bay.w / 2 < x1) { g.save(); hall.bay(g, bay, kit); g.restore(); g.lineCap = 'round'; }
    // a sun gate has a well in the roof beside it, and a mirror of bronze hung in the light
    for (const d of suns()) {
      const x = d.x + MIRROR[0], y = CEIL + MIRROR[1], lean = -.5 + .9 * d.pour;
      g.fillStyle = '#fff6d8'; g.fillRect(x - 22, CEIL, 44, 50); g.fillStyle = '#5a4326'; g.fillRect(x - 1.5, CEIL + 50, 3, MIRROR[1] - 50);
      g.save(); g.translate(x, y); g.rotate(lean); g.fillStyle = '#8a6a2c'; g.fillRect(-24, -4, 48, 8); g.fillStyle = '#f3d27c'; g.fillRect(-21, -2, 42, 4); g.restore();
    }
    // Thot's wall
    g.fillStyle = '#dbc9a3'; g.fillRect(WALLX - 200, -96, 400, 192);
    g.strokeStyle = 'rgba(70,50,28,.55)'; g.lineWidth = 2; g.strokeRect(WALLX - 192, -88, 384, 176); g.lineWidth = 1; g.strokeRect(WALLX - 186, -82, 372, 164);
    g.lineWidth = 1.8; g.save(); g.translate(.8, .8); g.strokeStyle = 'rgba(255,240,210,.3)'; ibis(g, 1); ibisEye(g, 0); g.restore(); g.strokeStyle = 'rgba(74,52,28,.5)'; ibis(g, 1); ibisEye(g, 0);
    for (const d of upright()) {
      if (!d.pit) {
        g.fillStyle = '#8d7757'; g.fillRect(d.x - d.w / 2 - 24, CEIL, 15, 300); g.fillRect(d.x + d.w / 2 + 9, CEIL, 15, 300);
        g.fillStyle = 'rgba(24,14,6,.4)'; g.fillRect(d.x - d.w / 2 - 9, CEIL, 9, 300); g.fillRect(d.x + d.w / 2, CEIL, 9, 300);
      }
      g.save(); g.beginPath(); g.rect(d.x - d.w / 2 - 2, CEIL, d.w + 4, 300); g.clip();
      g.save(); (FACES[d.kind] ?? FACES.door)(d); g.restore();
      const r = d.w * .32, y = sealY(d); g.fillStyle = '#857050'; g.beginPath(); g.arc(d.x, y, r + 5, 0, 6.3); g.fill();
      g.strokeStyle = 'rgba(44,30,16,.7)'; g.lineWidth = 2.2; sealMark(g, d, d.x, y, r);
      g.restore();
    }
    // ceiling and floor edges with shadow
    let gr = g.createLinearGradient(0, CEIL, 0, CEIL + 70); gr.addColorStop(0, 'rgba(16,8,4,.5)'); gr.addColorStop(1, 'rgba(16,8,4,0)'); g.fillStyle = gr; g.fillRect(x0, CEIL, x1 - x0, 70);
    gr = g.createLinearGradient(0, FLOOR - 50, 0, FLOOR); gr.addColorStop(0, 'rgba(16,8,4,0)'); gr.addColorStop(1, 'rgba(16,8,4,.45)'); g.fillStyle = gr; g.fillRect(x0, FLOOR - 50, x1 - x0, 50);
    g.fillStyle = '#4f4032'; g.fillRect(x0, CEIL - 14, x1 - x0, 14); g.fillStyle = '#cdb68c'; g.fillRect(x0, FLOOR, x1 - x0, 5); g.fillStyle = '#7c6a4e'; g.fillRect(x0, FLOOR + 5, x1 - x0, 11);
    // the pits and what crosses them: water under a bridge that falls away from the player, embers under stones that rise
    for (const d of doors) if (d.pit) {
      const { from, to } = d.pit, deep = g.createLinearGradient(0, FLOOR, 0, FLOOR + 380);
      deep.addColorStop(0, '#15101a'); deep.addColorStop(1, ABYSS[d.kind]);
      g.fillStyle = deep; g.fillRect(from, FLOOR, to - from, 380);
      g.fillStyle = '#9c8763';
      d.stones.forEach((x, i) => { const p = clamp(d.o * 2 - i * .5); g.fillRect(x - 27, FLOOR + 250 * (1 - p * p * (3 - 2 * p)), 54, 380); });
      if (d.kind == 'bridge') { g.save(); g.translate(from, FLOOR); g.rotate(d.o * Math.PI / 2); g.fillStyle = '#b39b74'; g.fillRect(0, from - to, 18, to - from); g.restore(); }
      if (d.kind == 'ferry') drawFerry(d, t);
      if (d.kind == 'balance') drawBalance(d);
    }
    drawStairs(x0, x1, y0, y1);
  }
  // A shaft from the passage above to the one below: laid wall behind, two chutes at the top, and the lift hung between
  // its ropes with a bin for the sand. The counterweight comes up as the lift goes down.
  function drawShaft(s, t) {
    const w = s.to - s.from, fall = s.lifts.length * SHAFT.drop, at = sunk(s) - s.top, chutes = [s.from + 70, s.from + 140];
    g.save(); g.translate(0, s.top);
    g.save(); g.beginPath(); g.rect(s.from, CEIL, w, 300 + fall); g.clip();
    g.fillStyle = hall.mortar; g.fillRect(s.from, CEIL, w, 300 + fall); courses(s.from, s.to, CEIL, FLOOR + fall, .74);
    g.fillStyle = 'rgba(16,8,4,.45)'; g.fillRect(s.from, FLOOR + 16, 12, fall); g.fillRect(s.to - 12, CEIL, 12, fall - 14);
    g.restore();
    g.fillStyle = '#4f4032'; g.fillRect(s.from, CEIL - 14, w, 14); g.fillStyle = '#cdb68c'; g.fillRect(s.from, FLOOR + fall, w, 5); g.fillStyle = '#7c6a4e'; g.fillRect(s.from, FLOOR + fall + 5, w, 11);
    g.fillStyle = '#6b5539';
    for (const x of chutes) { g.beginPath(); g.moveTo(x - 22, CEIL); g.lineTo(x + 22, CEIL); g.lineTo(x + 9, CEIL + 34); g.lineTo(x - 9, CEIL + 34); g.fill(); }
    // ropes, the counterweight on its own rope, then the lift and its bin
    const y = FLOOR + at, cw = FLOOR + fall - 70 - at;
    g.strokeStyle = '#2a2016'; g.lineWidth = 3; g.beginPath();
    for (const x of [s.from + 22, s.to - 70]) { g.moveTo(x, CEIL); g.lineTo(x, y); }
    g.moveTo(s.to - 30, CEIL); g.lineTo(s.to - 30, cw); g.stroke();
    g.fillStyle = '#5d4c36'; g.fillRect(s.to - 48, cw, 36, 58); g.fillStyle = 'rgba(255,240,210,.14)'; g.fillRect(s.to - 48, cw, 36, 2);
    const poured = s.lifts.reduce((a, d) => a + d.pour, 0) / s.lifts.length;
    g.fillStyle = '#3f3324'; g.fillRect(s.from + 30, y - 50, 150, 50); g.fillStyle = '#2a2016'; g.fillRect(s.from + 36, y - 50, 138, 44);
    g.fillStyle = '#d9bd86'; g.fillRect(s.from + 36, y - 6 - 38 * poured, 138, 38 * poured);
    g.fillStyle = '#b39b74'; g.fillRect(s.from + 8, y, w - 16, 14); g.fillStyle = '#7c6a4e'; g.fillRect(s.from + 8, y + 14, w - 16, 5);
    // sand falls the whole way from the chutes while a lift is being filled
    for (const d of s.lifts) if (d.pour > 0 && d.pour < 1) for (const [i, x] of chutes.entries()) {
      g.fillStyle = 'rgba(226,196,140,.9)'; g.fillRect(x - 3, CEIL + 34, 6, y - 44 - CEIL - 34);
      g.fillStyle = 'rgba(255,236,190,.9)'; for (let q = (t * 900 + i * 31) % 26; q < y - 44 - CEIL - 34; q += 26) g.fillRect(x - 3 + (q * 7 + i) % 5, CEIL + 34 + q, 2, 9);
    }
    g.restore();
  }
  function drawScene(x0, x1, y0, y1, t) {
    g.fillStyle = hall.rock; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    level(g, x0, x1, (a, b, depth) => drawPassage(a, b, y0 - depth, y1 - depth, t));
    for (const s of shafts) drawShaft(s, t);
    // what an obstacle's signs say is carved in a tablet beside it; in a dark chamber a torch holder hangs before each
    for (const d of said()) {
      const x = d.at + TABLET[0], y = TABLET[1] + d.depth;
      g.fillStyle = '#dbc9a3'; g.fillRect(x - 65, y - 50, 130, 100); g.strokeStyle = 'rgba(70,50,28,.55)'; g.lineWidth = 2; g.strokeRect(x - 59, y - 44, 118, 88);
      g.save(); g.translate(x, y); g.strokeStyle = 'rgba(48,32,16,.8)'; numerals(g, d.numbers, 104, 74); g.restore();
    }
    g.fillStyle = '#33271a';
    for (const [x, , y] of holders()) { g.beginPath(); g.moveTo(x - 9, y - 62); g.lineTo(x + 9, y - 62); g.lineTo(x + 4, y - 46); g.lineTo(x - 4, y - 46); g.fill(); g.fillRect(x - 2, y - 46, 4, 12); }
    g.fillStyle = 'rgba(214,192,150,.8)'; for (const p of grit) g.fillRect(p.x, p.y, p.s, p.s);
  }

  // what a hall is handed to draw with
  const kit = { F: FLOOR, C: CEIL, hash, glyph, t: 0, flame: (...a) => flame(...a), spot: (...a) => spot(...a) };
  function spot(x, y, r, stops) { if (r <= 1) return; const gr = lg.createRadialGradient(x, y, 0, x, y, r); for (const [p, c] of stops) gr.addColorStop(p, c); lg.fillStyle = gr; lg.fillRect(x - r, y - r, 2 * r, 2 * r); }
  function torchR(t) { const f = 1 + .035 * Math.sin(t * 11) + .03 * Math.sin(t * 17.3 + 1) + .02 * Math.sin(t * 29.1); return 600 * f * torch.lit * (.52 + .16 * torches); }
  function buildLight(t, k, ox, oy) {
    lg.setTransform(1, 0, 0, 1, 0, 0); lg.globalCompositeOperation = 'source-over'; lg.fillStyle = rgb(hall.night); lg.fillRect(0, 0, L.width, L.height);
    lg.setTransform(.5 * k, 0, 0, .5 * k, .5 * ox, .5 * oy); lg.globalCompositeOperation = 'lighter';
    spot(-300, -20, 520, [[0, 'rgba(110,140,255,.5)'], [1, 'rgba(40,60,160,0)']]);
    // torchlight stops at a closed door and slips in under one that is lifting
    const ty = torch.y - 18; lg.save(); lg.beginPath();
    // beyond a block the light keeps between the rays through the edges of its opening; bars let it all through
    let xs = -1e4, lo = () => -3000, hi = () => 3000, open = true;
    const seg = (a, b) => { lg.moveTo(a, lo(a)); lg.lineTo(b, lo(b)); lg.lineTo(b, hi(b)); lg.lineTo(a, hi(a)); lg.closePath(); };
    for (const b of upright()) {
      if (b.x < torch.x || b.kind == 'bars') continue;
      const xl = b.x - b.w / 2, [top, bot] = gap(b).map(y => y + b.depth); seg(xs, xl); lg.rect(xl, -3000, b.w, 6000);
      if (bot - top < 3) { open = false; break; }
      const ray = y => x => ty + (y - ty) * (x - torch.x) / (xl - torch.x), lo0 = lo, hi0 = hi, r0 = ray(top), r1 = ray(bot);
      if (top > CEIL + b.depth + 1) lo = x => Math.max(lo0(x), r0(x));
      if (bot < FLOOR + b.depth - 1) hi = x => Math.min(hi0(x), r1(x));
      xs = xl;
    }
    if (open) seg(xs, 1e4); lg.clip();
    spot(torch.x, ty, torchR(t), [[0, 'rgba(255,240,208,1)'], [.14, 'rgba(255,210,146,.94)'], [.4, 'rgba(232,142,70,.5)'], [.72, 'rgba(170,80,30,.16)'], [1, 'rgba(120,40,10,0)']]);
    lg.restore();
    const pulse = .7 + .3 * Math.sin(t * 2.4);
    inBays(lg, bay => hall.light(lg, bay, kit));
    // daylight down the well of a sun gate, thrown by its mirror to the floor or to the gate
    for (const d of suns()) {
      const { mx, my, tx, ty } = mirror(d);
      lg.strokeStyle = 'rgba(255,238,180,.7)'; lg.lineWidth = 30; lg.lineCap = 'butt'; lg.beginPath(); lg.moveTo(mx, CEIL + d.depth); lg.lineTo(mx, my); lg.lineTo(tx, ty); lg.stroke();
      spot(tx, ty, 150, [[0, 'rgba(255,236,170,.8)'], [1, 'rgba(200,140,40,0)']]);
    }
    for (const d of upright()) {
      const y = sealY(d) + d.depth;
      spot(d.x, y, 120, [[0, `rgba(80,225,205,${.55 * d.seal * pulse})`], [1, 'rgba(20,90,90,0)']]);
      spot(d.x, y, 170, [[0, `rgba(255,205,110,${.8 * d.gold})`], [1, 'rgba(160,90,20,0)']]);
    }
    for (const d of said()) spot(d.at + TABLET[0], TABLET[1] + d.depth, 120, [[0, `rgba(80,225,205,${.45 * d.seal * pulse})`], [1, 'rgba(20,90,90,0)']]);
    for (const [x, d, y] of holders()) spot(x, y - 70, 380 * d.fire * (1 + .04 * Math.sin(t * 9 + x)), [[0, 'rgba(255,232,190,.95)'], [.4, 'rgba(232,142,70,.5)'], [1, 'rgba(120,60,10,0)']]);
    spot(gate.x, gate.depth, 240, [[0, `rgba(80,225,205,${.6 * gate.ink})`], [1, 'rgba(20,90,90,0)']]);
    spot(WALLX + EYE[0], EYE[1], 190, [[0, `rgba(80,225,205,${.6 * fx.scribe * fx.trace * pulse})`], [1, 'rgba(20,90,90,0)']]);
    spot(beam.x, beam.y, 110, [[0, `rgba(255,215,130,${.7 * beam.a})`], [1, 'rgba(160,90,20,0)']]);
    spot(WALLX, 0, 330, [[0, `rgba(255,226,170,${.55 * fx.wall})`], [1, 'rgba(120,70,20,0)']]);
    spot(gate.x + 350, gate.depth - 40, 640, [[0, `rgba(255,232,170,${fx.beyond})`], [.5, `rgba(240,170,80,${.5 * fx.beyond})`], [1, 'rgba(120,60,10,0)']]);
    const dy = gate.depth + FLOOR - flight.up - 120;
    const up = above.glow.join(',');   // the light on the stairs is that of the hall above
    spot(flight.door.x, dy, 1500, [[0, `rgba(${up},${.42 * fx.summit})`], [1, `rgba(${up},0)`]]);
    spot(flight.door.x, dy, 620, [[0, `rgba(255,252,240,${fx.summit})`], [.4, `rgba(${up},${.7 * fx.summit})`], [1, `rgba(${up},0)`]]);
  }
  function flame(x, y, s, lean, t) {
    const cols = ['rgba(255,96,24,.5)', 'rgba(255,176,56,.75)', 'rgba(255,246,214,.95)'], ws = [15, 10, 5.5], hs = [46, 33, 18];
    for (let i = 0; i < 3; i++) {
      const w = ws[i] * s, h = hs[i] * s * (1 + .08 * Math.sin(t * 9 + i * 2)), tip = lean * h * .55 + Math.sin(t * 6.3 + i) * 3 * s;
      g.fillStyle = cols[i]; g.beginPath(); g.moveTo(x - w, y); g.bezierCurveTo(x - w, y - h * .5, x + tip - w * .25, y - h * .72, x + tip, y - h); g.bezierCurveTo(x + tip + w * .3, y - h * .6, x + w, y - h * .42, x + w, y); g.arc(x, y, w, 0, Math.PI); g.fill();
    }
    const gr = g.createRadialGradient(x, y - 12 * s, 0, x, y - 12 * s, 70 * s); gr.addColorStop(0, 'rgba(255,190,90,.35)'); gr.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = gr; g.fillRect(x - 70 * s, y - 82 * s, 140 * s, 140 * s);
  }
  function emissive(t) {
    const pulse = .65 + .35 * Math.sin(t * 2.4); g.lineCap = 'round'; g.lineJoin = 'round';
    const lit = (col, a, blur, fn) => { if (a < .01) return; g.save(); g.globalAlpha = clamp(a); g.strokeStyle = col; g.shadowColor = col; g.shadowBlur = blur * DPR; fn(); g.restore(); };
    for (const d of upright()) {
      g.save(); g.translate(0, d.depth); g.beginPath(); g.rect(d.x - d.w / 2 - 30, CEIL, d.w + 60, 300); g.clip();
      const r = d.w * .32, y = sealY(d);
      g.lineWidth = 2.4; lit('#5fe0cf', d.seal * pulse, 18, () => sealMark(g, d, d.x, y, r)); lit('#ffd27a', d.gold, 22, () => sealMark(g, d, d.x, y, r));
      g.translate(0, -d.o * 300);
      if (d === gate && gate.ink > 0) {
        g.lineWidth = 2; const per = 2 * (100 + 196), per2 = 2 * (84 + 180);
        lit('#5fe0cf', 1, 16, () => { g.setLineDash([per * gate.ink, per]); g.strokeRect(d.x - 50, -98, 100, 196); g.setLineDash([per2 * gate.ink, per2]); g.strokeRect(d.x - 42, -90, 84, 180); });
      }
      g.restore();
    }
    for (const d of said()) { g.save(); g.translate(d.at + TABLET[0], TABLET[1] + d.depth); for (const [col, a] of [['#5fe0cf', d.seal * pulse], ['#ffd27a', d.gold]]) lit(col, a, 5, () => numerals(g, d.numbers, 104, 74)); g.restore(); }
    for (const [x, d, y] of holders()) if (d.fire > .01) flame(x, y - 62, .75 * Math.sqrt(d.fire), 0, t + x);
    inBays(g, bay => hall.glint(g, bay, kit));
    for (const d of suns()) {
      const { mx, my, tx, ty } = mirror(d);
      g.save(); g.strokeStyle = 'rgba(255,238,180,.16)'; g.lineWidth = 26; g.beginPath(); g.moveTo(mx, CEIL + d.depth); g.lineTo(mx, my); g.lineTo(tx, ty); g.stroke();
      const gr = g.createRadialGradient(mx, my, 0, mx, my, 26); gr.addColorStop(0, 'rgba(255,250,220,.9)'); gr.addColorStop(1, 'rgba(255,210,120,0)'); g.fillStyle = gr; g.fillRect(mx - 26, my - 26, 52, 52); g.restore();
    }
    g.save(); g.translate(0, gate.depth); g.lineWidth = 2.2; lit('#ffd27a', fx.summit, 20, () => { sunDisc(g, flight.door.x, FLOOR - flight.up - 257, 7); g.strokeRect(flight.door.x - 56, FLOOR - flight.up - 224, 112, 224); }); g.restore();
    // Thot: light runs along the carving with a spark at each tip, then the eye opens
    g.lineWidth = 2; let tips = [];
    lit('#7ff0e0', fx.scribe * (.8 + .2 * pulse), 16, () => { tips = ibis(g, fx.trace); if (fx.eye > 0) ibisEye(g, fx.eye); });
    for (const [x, y] of tips) { const gr = g.createRadialGradient(WALLX + x, y, 0, WALLX + x, y, 9); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(95,224,207,0)'); g.fillStyle = gr; g.fillRect(WALLX + x - 9, y - 9, 18, 18); }
    if (fx.eye > .3) { g.fillStyle = `rgba(190,255,245,${fx.eye * fx.scribe})`; g.beginPath(); g.arc(WALLX + EYE[0], EYE[1], 2.2 * fx.eye, 0, 6.3); g.fill(); }
    // the beam from the beak tip that writes each digit
    if (beam.a > .01 && beam.el) {
      const r = beam.el.getBoundingClientRect(), o = stage.getBoundingClientRect(), k = S * cam.z, ox = WALLX + BEAK[0], oy = BEAK[1];
      beam.x = (r.left - o.left + r.width / 2 - W / 2) / k + cam.x; beam.y = (r.top - o.top + r.height / 2 - H * .45) / k + cam.y;
      g.save(); g.globalAlpha = beam.a * (.82 + .18 * Math.sin(t * 43)); g.beginPath(); g.moveTo(ox, oy); g.lineTo(beam.x, beam.y);
      g.strokeStyle = 'rgba(120,240,225,.3)'; g.lineWidth = 8; g.stroke(); g.strokeStyle = '#fff7dc'; g.shadowColor = '#ffd27a'; g.shadowBlur = 14 * DPR; g.lineWidth = 1.6; g.stroke();
      for (const [x, y, rr] of [[beam.x, beam.y, 24], [ox, oy, 12]]) { const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(255,246,214,.9)'); gr.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, 2 * rr, 2 * rr); }
      g.restore();
    }
    // dust in the light
    const R = torchR(t), block = upright().find(b => b.x > torch.x && b.o < .5), bx = block ? block.x : 1e5;
    for (const p of dust) {
      const x = p.x + Math.sin(t * .21 + p.p) * 26, y = p.y + ground(x) - rise(x) + Math.sin(t * .33 + p.p * 2) * 16; if (x > bx) continue;
      const a = clamp(1 - Math.hypot(x - torch.x, y - torch.y + 18) / R); if (a <= 0) continue;
      g.fillStyle = `rgba(255,222,170,${.55 * a * a})`; g.beginPath(); g.arc(x, y, p.s, 0, 6.3); g.fill();
    }
    for (const e of embers) { const u = e.t / e.l; g.fillStyle = `rgba(255,${200 - 140 * u | 0},${90 - 80 * u | 0},${1 - u})`; g.beginPath(); g.arc(e.x, e.y, e.s * (1 - u * .5), 0, 6.3); g.fill(); }
    flame(torch.x, torch.y, (.55 + .45 * Math.sqrt(torch.lit)) * (.8 + .07 * torches), clamp(-torch.vx / 260, -1, 1), t);
  }

  function render(t) {
    const k = S * cam.z, ox = W / 2 - cam.x * k + shx, oy = H * .45 - cam.y * k + shy;
    g.setTransform(DPR * k, 0, 0, DPR * k, DPR * ox, DPR * oy); g.globalCompositeOperation = 'source-over';
    view = [cam.x - W / 2 / k - 30, cam.x + W / 2 / k + 30]; kit.t = t;
    drawScene(view[0], view[1], cam.y - H * .45 / k - 30, cam.y + H * .55 / k + 30, t);
    buildLight(t, k, ox, oy);
    g.setTransform(DPR, 0, 0, DPR, 0, 0); g.globalCompositeOperation = 'multiply'; g.drawImage(L, 0, 0, W, H);
    g.setTransform(DPR * k, 0, 0, DPR * k, DPR * ox, DPR * oy); g.globalCompositeOperation = 'lighter'; emissive(t);
    g.setTransform(DPR, 0, 0, DPR, 0, 0); g.globalCompositeOperation = 'source-over';
    // rewards flying to the counters
    g.globalCompositeOperation = 'lighter';
    for (const f of fly) {
      if (f.t <= 0) continue;
      for (let i = 0; i < 5; i++) {
        const u = clamp((f.t - i * .035) / f.d), e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, v = 1 - e;
        const x = v * v * f.x0 + 2 * v * e * f.cx + e * e * f.x1, y = v * v * f.y0 + 2 * v * e * f.cy + e * e * f.y1, r = f.s * (1 - i * .16);
        const gr = g.createRadialGradient(x, y, 0, x, y, r * 3); gr.addColorStop(0, f.c + (i ? '.35)' : '1)')); gr.addColorStop(1, f.c + '0)'); g.fillStyle = gr; g.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
      }
    }
    g.globalCompositeOperation = 'source-over';
    // the light of the next floor floods the view from its doorway, then turns to night
    if (fx.veil > .001) {
      const X = sx(flight.door.x), Y = sy(gate.depth + FLOOR - flight.up - 120), c = above.glow.map((v, i) => v + ([6, 5, 10][i] - v) * fx.dusk | 0).join(',');
      const gr = g.createRadialGradient(X, Y, 0, X, Y, Math.hypot(W, H) * (.12 + fx.veil));
      gr.addColorStop(0, `rgba(${c},${clamp(fx.veil * 1.6)})`); gr.addColorStop(1, `rgba(${c},${fx.veil * fx.veil})`);
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
    }
  }

  function update(t, rdt) {
    const dt = Math.min(rdt, .05);
    torch.vx = (torch.x - torch.px) / Math.max(dt, .001); torch.px = torch.x;
    // on the stairs the torch climbs with its bearer, with a small lift for every step taken
    const k = (torch.x - flight.foot) / STEP.w, tread = k > 0 && k < STEP.n ? Math.abs(Math.sin(Math.PI * k)) * 7 : 0;
    torch.y = 34 + ground(torch.x) - rise(torch.x) - tread - torch.lift + Math.sin(t * 1.7) * 5;
    if (ct.follow) { ct.x = torch.x + 80; ct.y = -10 + ground(torch.x) - rise(torch.x); ct.z = 1; }
    const a = 1 - Math.exp(-rdt * 2.3); cam.x += (ct.x - cam.x) * a; cam.y += (ct.y - cam.y) * a; cam.z += (ct.z - cam.z) * a;
    shake *= Math.exp(-dt * 1.2); shx = calm ? 0 : (Math.random() - .5) * shake * 5; shy = calm ? 0 : (Math.random() - .5) * shake * 5;
    if (Math.random() < dt * 16 * torch.lit) embers.push({ x: torch.x + (Math.random() - .5) * 10, y: torch.y - 24, vx: (Math.random() - .5) * 26 - torch.vx * .12, vy: -34 - Math.random() * 44, t: 0, l: .8 + Math.random() * .9, s: 1 + Math.random() * 1.4 });
    if (beam.a > 0) { beam.a = Math.max(0, beam.a - rdt / .6); if (beam.a > .35 && Math.random() < dt * 40) embers.push({ x: beam.x + (Math.random() - .5) * 8, y: beam.y, vx: (Math.random() - .5) * 50, vy: -10 - Math.random() * 40, t: 0, l: .35 + Math.random() * .4, s: .8 + Math.random() }); }
    for (let i = embers.length - 1; i >= 0; i--) { const e = embers[i]; e.t += dt; e.x += (e.vx + Math.sin(t * 5 + i) * 14) * dt; e.y += e.vy * dt; if (e.t >= e.l) embers.splice(i, 1); }
    for (const d of upright()) if (d.o > .01 && d.o < .97) for (let i = 0; i < 2; i++) grit.push({ x: d.x + (Math.random() - .5) * (d.w + 24), y: d.depth + (Math.random() < .6 ? CEIL : FLOOR - d.o * 300), end: d.depth + FLOOR, vy: 20 + Math.random() * 60, s: 1 + Math.random() * 1.8, t: 0 });
    for (let i = grit.length - 1; i >= 0; i--) { const p = grit[i]; p.t += dt; p.vy += 520 * dt; p.y += p.vy * dt; if (p.y > p.end) grit.splice(i, 1); }
    for (let i = fly.length - 1; i >= 0; i--) { const f = fly[i]; f.t += dt; if (f.t >= f.d + .15) { fly.splice(i, 1); f.done(); } }
    hooks.forEach(fn => fn());
  }

  const api = {
    // a height given from outside is measured from the passage the player stands in
    build, resize, update, render, sx, sy: y => sy(y + ground(torch.x)),
    get doors() { return doors; }, get gate() { return gate; }, get torch() { return torch; }, get fx() { return fx; }, get cam() { return cam; }, get aim() { return ct; },
    get size() { return { W, H, S }; }, get flight() { return flight; }, get bays() { return bays; },
    get awake() { return awake; }, set awake(v) { awake = v; },
    scale: () => S * cam.z,
    // where Thot's writing ends on screen, and how many pixels a world unit is there
    anchor: () => ({ x: sx(WALLX + 8), y: sy(0), scale: S * cam.z }),
    onFrame: fn => hooks.push(fn),
    setTorches(n) { torches = n; },
    quake(v) { shake = v; },
    beamTo(el) { beam.el = el; beam.a = 1; },
    look(x, y, z) { ct.follow = false; ct.x = x; ct.y = y + ground(torch.x); ct.z = z; },
    lookAtWall() { api.look(WALLX, 0, Math.min(1.5, W * .94 / (400 * S))); },
    // the tablet is centred on screen, so the camera puts the torch in the gap to its left
    frameBeside(width) { ct.follow = false; ct.x = torch.x + (W / 2 - Math.max(24, (W - width) / 4)) / (S * ct.z); },
    async walkTo(x, ms = Math.max(1300, Math.abs(x - torch.x) / PACE * 1000), ease) { ct.follow = true; await clock.tween(torch, 'x', x, ms, ease); ct.follow = false; },
    // a mote of light from one screen point to another; resolves when it lands
    fly(x0, y0, x1, y1, c, s, delay = 0) {
      return new Promise(done => fly.push({ x0, y0, x1, y1, cx: (x0 + x1) / 2 + (Math.random() - .5) * 180, cy: Math.min(y0, y1) - 60 - Math.random() * 90, t: -delay, d: .9 + Math.random() * .3, c, s, done }));
    },
  };
  return api;
}
