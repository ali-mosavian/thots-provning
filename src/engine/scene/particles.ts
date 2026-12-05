// The small things adrift in the passage: dust in the torchlight, embers off the flame, grit off a moving block, and
// the motes of light that carry a reward to its counter.
import type { Block, Ctx, Plan, Torch } from '../types.ts';
import { halo } from '../brush.ts';
import { clamp, easeInOut } from '../clock.ts';
import { rnd } from './math.ts';
import { CEIL, FLOOR } from './measures.ts';
import { rise } from './plan.ts';

interface Dust {
  x: number;
  y: number;
  /** its own phase of the drift */
  p: number;
  s: number;
}

/** t: its age. l: how long it lives. */
interface Ember {
  x: number;
  y: number;
  vx: number;
  vy: number;
  t: number;
  l: number;
  s: number;
}

interface Grit {
  x: number;
  y: number;
  /** the floor it falls to */
  end: number;
  vy: number;
  s: number;
  t: number;
}

/** From (x0, y0) to (x1, y1) on screen, bowing through (cx, cy). t: its age, below zero while it waits. d: its flight. */
interface Mote {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  cx: number;
  cy: number;
  t: number;
  d: number;
  /** its colour as the start of an rgba(), up to the alpha */
  c: string;
  s: number;
  done(): void;
}

export interface Particles {
  dust: Dust[];
  embers: Ember[];
  grit: Grit[];
  motes: Mote[];
}

const DUST_EVERY = 30; // one mote of dust for this much passage
const GRAVITY = 520;
const LINGER = 0.15; // a mote stays this long after it lands
const TRAIL = 5;

export function newParticles({ gate, flight }: Plan): Particles {
  const dust = Array.from({ length: Math.round((gate.x + 2000) / DUST_EVERY) }, () => ({
    x: rnd(-400, flight.door.x + 200),
    y: rnd(-140, 140),
    p: Math.random() * 7,
    s: 0.7 + Math.random() * 1.5,
  }));
  return { dust, embers: [], grit: [], motes: [] };
}

// ---- embers ----

export function shedTorchEmber(embers: Ember[], torch: Torch, dt: number): void {
  if (Math.random() < dt * 16 * torch.lit) {
    embers.push({
      x: torch.x + (Math.random() - 0.5) * 10,
      y: torch.y - 24,
      vx: (Math.random() - 0.5) * 26 - torch.vx * 0.12,
      vy: -34 - Math.random() * 44,
      t: 0,
      l: 0.8 + Math.random() * 0.9,
      s: 1 + Math.random() * 1.4,
    });
  }
}

export function shedBeamEmber(embers: Ember[], x: number, y: number, dt: number): void {
  if (Math.random() < dt * 40) {
    embers.push({
      x: x + (Math.random() - 0.5) * 8,
      y,
      vx: (Math.random() - 0.5) * 50,
      vy: -10 - Math.random() * 40,
      t: 0,
      l: 0.35 + Math.random() * 0.4,
      s: 0.8 + Math.random(),
    });
  }
}

export function driftEmbers(embers: Ember[], t: number, dt: number): void {
  for (let i = embers.length - 1; i >= 0; i--) {
    const e = embers[i];
    e.t += dt;
    e.x += (e.vx + Math.sin(t * 5 + i) * 14) * dt;
    e.y += e.vy * dt;
    if (e.t >= e.l) embers.splice(i, 1);
  }
}

export function drawEmbers(c: Ctx, embers: readonly Ember[]): void {
  for (const e of embers) {
    const u = e.t / e.l;
    c.fillStyle = `rgba(255,${(200 - 140 * u) | 0},${(90 - 80 * u) | 0},${1 - u})`;
    c.beginPath();
    c.arc(e.x, e.y, e.s * (1 - u * 0.5), 0, 6.3);
    c.fill();
  }
}

// ---- grit ----

/** A block on its way open sheds grit from the ceiling and from its own lower edge. */
export function shedGrit(grit: Grit[], moving: readonly Block[]): void {
  for (const d of moving) {
    if (!(d.o > 0.01 && d.o < 0.97)) continue;
    for (let i = 0; i < 2; i++) {
      grit.push({
        x: d.x + (Math.random() - 0.5) * (d.w + 24),
        y: d.depth + (Math.random() < 0.6 ? CEIL : FLOOR - d.o * 300),
        end: d.depth + FLOOR,
        vy: 20 + Math.random() * 60,
        s: 1 + Math.random() * 1.8,
        t: 0,
      });
    }
  }
}

export function dropGrit(grit: Grit[], dt: number): void {
  for (let i = grit.length - 1; i >= 0; i--) {
    const p = grit[i];
    p.t += dt;
    p.vy += GRAVITY * dt;
    p.y += p.vy * dt;
    if (p.y > p.end) grit.splice(i, 1);
  }
}

export function drawGrit(c: Ctx, grit: readonly Grit[]): void {
  c.fillStyle = 'rgba(214,192,150,.8)';
  for (const p of grit) c.fillRect(p.x, p.y, p.s, p.s);
}

// ---- dust ----

/** Dust shows only in the torch's light, of radius `lit`, and not beyond `wall`, the first shut block ahead. */
export function drawDust(
  c: Ctx,
  dust: readonly Dust[],
  plan: Plan,
  torch: Torch,
  lit: number,
  wall: number,
  t: number,
): void {
  for (const p of dust) {
    const x = p.x + Math.sin(t * 0.21 + p.p) * 26;
    const y = p.y + plan.ground(x) - rise(plan.flight, x) + Math.sin(t * 0.33 + p.p * 2) * 16;
    if (x > wall) continue;

    const a = clamp(1 - Math.hypot(x - torch.x, y - torch.y + 18) / lit);
    if (a <= 0) continue;

    c.fillStyle = `rgba(255,222,170,${0.55 * a * a})`;
    c.beginPath();
    c.arc(x, y, p.s, 0, 6.3);
    c.fill();
  }
}

// ---- motes ----

/** Sends a mote on its way; resolves when it has landed. */
export function launchMote(
  motes: Mote[],
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  c: string,
  s: number,
  delay: number,
): Promise<void> {
  return new Promise(done =>
    motes.push({
      x0,
      y0,
      x1,
      y1,
      cx: (x0 + x1) / 2 + (Math.random() - 0.5) * 180,
      cy: Math.min(y0, y1) - 60 - Math.random() * 90,
      t: -delay,
      d: 0.9 + Math.random() * 0.3,
      c,
      s,
      done,
    }),
  );
}

export function flyMotes(motes: Mote[], dt: number): void {
  for (let i = motes.length - 1; i >= 0; i--) {
    const f = motes[i];
    f.t += dt;
    if (f.t >= f.d + LINGER) {
      motes.splice(i, 1);
      f.done();
    }
  }
}

/** Each mote with a fading trail behind it, in screen pixels. */
export function drawMotes(c: Ctx, motes: readonly Mote[]): void {
  for (const f of motes) {
    if (f.t <= 0) continue;
    for (let i = 0; i < TRAIL; i++) {
      const e = easeInOut(clamp((f.t - i * 0.035) / f.d));
      const v = 1 - e;
      const x = v * v * f.x0 + 2 * v * e * f.cx + e * e * f.x1;
      const y = v * v * f.y0 + 2 * v * e * f.cy + e * e * f.y1;
      const r = f.s * (1 - i * 0.16);
      halo(c, x, y, r * 3, [
        [0, f.c + (i ? '.35)' : '1)')],
        [1, f.c + '0)'],
      ]);
    }
  }
}
