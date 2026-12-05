import type { Ctx, Hall, Shaft } from '../types.ts';
import { box } from '../brush.ts';
import type { Corridor } from './corridor.ts';
import { courses } from './masonry.ts';
import { CEIL, FLOOR, SHAFT } from './measures.ts';

const SPOUT = CEIL + 34; // where a chute lets go of its sand

// A shaft from the passage above to the one below: laid wall behind, two chutes at the top, and the lift hung between
// its ropes with a bin for the sand. The counterweight comes up as the lift goes down.
export function drawShaft(c: Ctx, { hall, sunk }: Corridor, s: Shaft, t: number): void {
  const fall = s.lifts.length * SHAFT.drop;
  const sunkBy = sunk(s) - s.top;
  const chutes = [s.from + 70, s.from + 140];
  const y = FLOOR + sunkBy;

  c.save();
  c.translate(0, s.top);
  shaftWall(c, hall, s, fall);
  chuteMouths(c, chutes);
  ropes(c, s, y, FLOOR + fall - 70 - sunkBy);
  liftWithBin(c, s, y);
  fallingSand(c, s, chutes, y, t);
  c.restore();
}

function shaftWall(c: Ctx, hall: Hall, s: Shaft, fall: number) {
  const w = s.to - s.from;

  c.save();
  c.beginPath();
  c.rect(s.from, CEIL, w, 300 + fall);
  c.clip();
  box(c, hall.mortar, s.from, CEIL, w, 300 + fall);
  courses(c, hall, s.from, s.to, CEIL, FLOOR + fall, 0.74);
  c.fillStyle = 'rgba(16,8,4,.45)';
  c.fillRect(s.from, FLOOR + 16, 12, fall);
  c.fillRect(s.to - 12, CEIL, 12, fall - 14);
  c.restore();

  box(c, '#4f4032', s.from, CEIL - 14, w, 14);
  box(c, '#cdb68c', s.from, FLOOR + fall, w, 5);
  box(c, '#7c6a4e', s.from, FLOOR + fall + 5, w, 11);
}

function chuteMouths(c: Ctx, chutes: readonly number[]) {
  c.fillStyle = '#6b5539';
  for (const x of chutes) {
    c.beginPath();
    c.moveTo(x - 22, CEIL);
    c.lineTo(x + 22, CEIL);
    c.lineTo(x + 9, SPOUT);
    c.lineTo(x - 9, SPOUT);
    c.fill();
  }
}

// the lift's two ropes, and the counterweight on its own
function ropes(c: Ctx, s: Shaft, lift: number, weight: number) {
  c.strokeStyle = '#2a2016';
  c.lineWidth = 3;
  c.beginPath();
  for (const x of [s.from + 22, s.to - 70]) {
    c.moveTo(x, CEIL);
    c.lineTo(x, lift);
  }
  c.moveTo(s.to - 30, CEIL);
  c.lineTo(s.to - 30, weight);
  c.stroke();

  box(c, '#5d4c36', s.to - 48, weight, 36, 58);
  box(c, 'rgba(255,240,210,.14)', s.to - 48, weight, 36, 2);
}

// the bin, as full as its lifts have been filled, on the platform
function liftWithBin(c: Ctx, s: Shaft, y: number) {
  const poured = s.lifts.reduce((a, d) => a + d.pour, 0) / s.lifts.length;
  box(c, '#3f3324', s.from + 30, y - 50, 150, 50);
  box(c, '#2a2016', s.from + 36, y - 50, 138, 44);
  box(c, '#d9bd86', s.from + 36, y - 6 - 38 * poured, 138, 38 * poured);

  box(c, '#b39b74', s.from + 8, y, s.to - s.from - 16, 14);
  box(c, '#7c6a4e', s.from + 8, y + 14, s.to - s.from - 16, 5);
}

// sand falls the whole way from the chutes while a lift is being filled
function fallingSand(c: Ctx, s: Shaft, chutes: readonly number[], y: number, t: number) {
  const drop = y - 44 - CEIL - 34;

  for (const d of s.lifts) {
    if (!(d.pour > 0 && d.pour < 1)) continue;
    for (const [i, x] of chutes.entries()) {
      box(c, 'rgba(226,196,140,.9)', x - 3, SPOUT, 6, drop);
      c.fillStyle = 'rgba(255,236,190,.9)';
      for (let q = (t * 900 + i * 31) % 26; q < drop; q += 26)
        c.fillRect(x - 3 + ((q * 7 + i) % 5), SPOUT + q, 2, 9);
    }
  }
}
