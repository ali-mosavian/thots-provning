// The halls: what a floor is built of, what stands along its wall and what light is its own. The scene lays the passage
// and asks the hall for the rest; a level names its hall with `look`.
// A bay is a free stretch of wall, { x, w, i }: its middle, its width and its number along the passage.
// c is a canvas in world units. k carries { F, C } (floor and ceiling), hash, glyph, flame, spot and the time t.
export const rgb = (v, k = 1) => `rgb(${v.map(n => n * k | 0)})`;

const GOLD = '#d8a94a';
const box = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
const disc = (c, col, x, y, r) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fill(); };
const trace = (c, pts) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); };
const shape = (c, col, pts) => { c.fillStyle = col; trace(c, pts); c.fill(); };
const line = (c, col, w, pts) => { c.strokeStyle = col; c.lineWidth = w; trace(c, pts); c.stroke(); };
const shade = (c, x0, y0, x1, y1, stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); return g; };

// An opening in the wall, from under the frieze down to the plinth. `view(top, h)` paints what is seen through it.
const TOP = k => k.C + 64, SILL = 100;
function opening(c, x, w, k, frame, view) {
  const top = TOP(k), h = SILL - top;
  c.save(); c.beginPath(); c.rect(x - w / 2, top, w, h); c.clip();
  view(top, h);
  box(c, 'rgba(10,8,16,.4)', x - w / 2, top, w, 8); box(c, 'rgba(10,8,16,.3)', x - w / 2, top, 7, h);
  c.restore();
  box(c, frame, x - w / 2 - 10, top - 9, 10, h + 9); box(c, frame, x + w / 2, top - 9, 10, h + 9); box(c, frame, x - w / 2 - 16, top - 9, w + 32, 9);
}
const daylight = (c, x, w, k, a) => box(c, `rgba(255,255,255,${a})`, x - w / 2, TOP(k), w, SILL - TOP(k));

function jar(c, x, F, h, col) {
  const w = h * .34;
  c.fillStyle = col; c.beginPath(); c.moveTo(x - w * .45, F - h);
  c.bezierCurveTo(x - w * 1.5, F - h * .75, x - w * 1.2, F - h * .1, x - w * .4, F); c.lineTo(x + w * .4, F);
  c.bezierCurveTo(x + w * 1.2, F - h * .1, x + w * 1.5, F - h * .75, x + w * .45, F - h); c.fill();
  box(c, '#5f3620', x - w * .62, F - h - 6, w * 1.24, 8);
  line(c, 'rgba(50,24,10,.45)', 2, [[x - w * .98, F - h * .58], [x + w * .98, F - h * .58]]);
  box(c, 'rgba(255,220,180,.16)', x - w * .7, F - h * .86, w * .22, h * .6);
}
function palm(c, x, y, s) {
  line(c, '#6a4a2a', 3 * s, [[x, y], [x + 5 * s, y - 40 * s]]);
  c.strokeStyle = '#2e5a3a'; c.lineWidth = 2.4 * s; c.beginPath();
  for (const [dx, dy] of [[-22, -6], [-16, -22], [2, -26], [20, -18], [24, -2]]) { c.moveTo(x + 5 * s, y - 40 * s); c.quadraticCurveTo(x + (5 + dx * .6) * s, y + (-46 + dy * .7) * s, x + (5 + dx) * s, y + (-40 + dy + 14) * s); }
  c.stroke();
}
// a small balance on a pedestal, the feather on one pan
function balance(c, x, F) {
  box(c, '#2b2e4a', x - 34, F - 34, 68, 34); box(c, GOLD, x - 34, F - 37, 68, 3);
  box(c, GOLD, x - 3, F - 150, 6, 114); box(c, GOLD, x - 58, F - 150, 116, 5); disc(c, GOLD, x, F - 153, 7);
  for (const s of [-1, 1]) {
    const px = x + s * 52;
    line(c, 'rgba(216,169,74,.8)', 1.4, [[px - 17, F - 96], [px, F - 146], [px + 17, F - 96]]);
    c.fillStyle = GOLD; c.beginPath(); c.arc(px, F - 96, 18, 0, Math.PI); c.fill();
  }
  disc(c, '#b5452c', x - 52, F - 103, 8);
  c.fillStyle = '#f4f0e2'; c.beginPath(); c.ellipse(x + 52, F - 110, 5, 15, .35, 0, 6.3); c.fill();
}

const SEALED = {
  stone: [182, 157, 116], mortar: '#5a4933', course: 50, brick: 120,
  rock: '#211c28', seam: '#2d2735',
  frieze: '#a48b63', edge: '#6b5539', ink: 'rgba(62,44,24,.62)', band: '#2f5ea8', trim: GOLD, plinth: [140, 118, 84],
  night: [19, 21, 40],     // the colour of the dark
  glow: [255, 243, 214],   // the light of this hall, as it falls down the stairs that lead to it
  // one sign of the frieze, stroked in the colour the scene has set; they stand 58 apart
  sign: (c, i, x, y, k) => k.glyph(c, (k.hash(i, 9) * 8) | 0, x, y, 12),
  bay() {},     // what stands in a bay, lit like the wall
  light() {},   // the light a bay gives, on the light map
  glint() {},   // what shines by itself in a bay
};

export const HALLS = {
  sealed: SEALED,

  // Skrivarnas sal: shelves of papyrus, and the desks where the scribes left their lamps burning.
  scribes: {
    ...SEALED, stone: [198, 160, 106], mortar: '#6a4a2c', frieze: '#b4905a', band: '#b5452c', plinth: [150, 112, 74], night: [28, 20, 26], glow: [255, 214, 150],
    bay(c, { x, i }, k) {
      if (i % 2) {
        box(c, '#6b4a2a', x - 62, k.F - 66, 124, 8); box(c, '#553820', x - 54, k.F - 58, 8, 58); box(c, '#553820', x + 46, k.F - 58, 8, 58);
        shape(c, '#e3d2a4', [[x - 20, k.F - 66], [x + 44, k.F - 66], [x + 44, k.F - 22], [x + 34, k.F - 16], [x - 20, k.F - 22]]);
        c.strokeStyle = 'rgba(70,40,20,.6)'; c.lineWidth = 1.3;
        for (let j = 0; j < 6; j++) k.glyph(c, (k.hash(i, j) * 8) | 0, x - 8 + (j % 3) * 20, k.F - 54 + (j / 3 | 0) * 19, 5);
        box(c, '#3a2a1c', x - 52, k.F - 74, 24, 8); disc(c, '#b5452c', x - 45, k.F - 70, 3); disc(c, '#16110e', x - 35, k.F - 70, 3);
        shape(c, '#8a6238', [[x + 20, k.F - 66], [x + 46, k.F - 66], [x + 40, k.F - 76], [x + 26, k.F - 76]]);
      } else {
        box(c, '#2e2118', x - 74, -78, 148, 150); c.strokeStyle = '#6b4a2a'; c.lineWidth = 4; c.strokeRect(x - 74, -78, 148, 150);
        for (let s = 0; s < 3; s++) {
          const y = -30 + s * 50; box(c, '#7a5632', x - 72, y, 144, 6);
          for (let j = 0; j < 6; j++) if (k.hash(i * 7 + s, j) > .22) { const px = x - 58 + j * 23, r = 8 + 2 * k.hash(j, i + s); disc(c, '#e3d2a4', px, y - r, r); disc(c, '#b89f6c', px, y - r, r * .38); }
        }
      }
    },
    light(c, { x, i }, k) { if (i % 2) k.spot(x + 33, k.F - 96, 230, [[0, 'rgba(255,214,150,.75)'], [1, 'rgba(160,80,20,0)']]); },
    glint(c, { x, i }, k) { if (i % 2) k.flame(x + 33, k.F - 78, .32, 0, k.t + x); },
  },

  // Solens sal: wells in the roof let the day in, and the gnomons tell the hour.
  sun: {
    ...SEALED, stone: [224, 197, 138], mortar: '#7a6336', frieze: '#dab45e', edge: '#8a6a2c', band: '#e08a2a', trim: '#fff0b0', plinth: [192, 160, 102],
    night: [60, 46, 32], glow: [255, 236, 168],
    sign(c, i, x, y) {
      c.beginPath(); c.arc(x, y, 5, 0, 6.3);
      for (let a = 0; a < 8; a++) { const u = a * Math.PI / 4, p = Math.cos(u), q = Math.sin(u); c.moveTo(x + 8.5 * p, y + 8.5 * q); c.lineTo(x + 13 * p, y + 13 * q); }
      c.stroke();
    },
    bay(c, { x, i }, k) {
      box(c, '#fff6d8', x - 52, k.C, 50, 50); box(c, 'rgba(90,60,14,.5)', x - 55, k.C, 3, 50); box(c, 'rgba(90,60,14,.5)', x - 2, k.C, 3, 50);
      if (i % 2) {
        box(c, '#8d7757', x + 14, k.F - 12, 62, 12);
        shape(c, '#c9ad74', [[x + 30, k.F - 12], [x + 36, k.F - 150], [x + 45, k.F - 166], [x + 54, k.F - 150], [x + 60, k.F - 12]]);
        shape(c, 'rgba(40,24,6,.3)', [[x + 45, k.F - 166], [x + 54, k.F - 150], [x + 60, k.F - 12], [x + 45, k.F - 12]]);
      } else {
        disc(c, '#8a6a2c', x + 46, -8, 43); disc(c, '#d9a640', x + 46, -8, 38); disc(c, '#f3d27c', x + 46, -8, 25);
        c.strokeStyle = 'rgba(90,60,14,.55)'; c.lineWidth = 2; c.beginPath();
        for (let a = 0; a < 16; a++) { const u = a * Math.PI / 8, p = Math.cos(u), q = Math.sin(u); c.moveTo(x + 46 + 28 * p, -8 + 28 * q); c.lineTo(x + 46 + 36 * p, -8 + 36 * q); }
        c.stroke();
      }
    },
    light(c, { x }, k) {
      shape(c, 'rgba(255,238,180,.62)', [[x - 52, k.C], [x - 2, k.C], [x + 92, k.F], [x + 2, k.F]]);
      k.spot(x + 47, k.F - 20, 220, [[0, 'rgba(255,232,170,.6)'], [1, 'rgba(200,140,40,0)']]);
    },
    glint(c, { x, i }, k) {
      shape(c, 'rgba(255,236,170,.07)', [[x - 52, k.C], [x - 2, k.C], [x + 92, k.F], [x + 2, k.F]]);
      c.fillStyle = 'rgba(255,244,200,.5)';
      for (let j = 0; j < 9; j++) { const u = (k.hash(i, j) + k.t * (.02 + .02 * k.hash(j, i))) % 1, y = k.C + 300 * u; c.fillRect(x - 46 + 94 * u + 40 * k.hash(j, i + 5), y, 1.6, 1.6); }
    },
  },

  // Förrådens sal: mud brick under timber, and the harvest stored along the wall.
  stores: {
    ...SEALED, stone: [172, 114, 78], mortar: '#4a2c1e', course: 25, brick: 60, frieze: '#8f5e3e', edge: '#4a2c1e', ink: 'rgba(48,22,10,.7)',
    band: '#d6ad55', trim: '#3e2a1a', plinth: [124, 86, 60], rock: '#1f1614', seam: '#2c1f1a', night: [34, 19, 15], glow: [255, 196, 126],
    sign(c, i, x, y) {
      c.beginPath();
      if (i % 2) { c.moveTo(x - 4, y - 10); c.lineTo(x + 4, y - 10); c.moveTo(x - 3, y - 10); c.quadraticCurveTo(x - 13, y + 2, x - 4, y + 11); c.lineTo(x + 4, y + 11); c.quadraticCurveTo(x + 13, y + 2, x + 3, y - 10); }
      else for (const s of [-7, 0, 7]) { c.moveTo(x - 12, y + s + 4); c.lineTo(x - 4, y + s - 4); c.lineTo(x + 4, y + s + 4); c.lineTo(x + 12, y + s - 4); }
      c.stroke();
    },
    bay(c, { x, w, i }, k) {
      box(c, '#3e2a1a', x - w / 2, k.C + 50, w, 13); box(c, 'rgba(255,220,180,.12)', x - w / 2, k.C + 50, w, 2);
      for (const s of [-1, 1]) { box(c, '#4a3220', x + s * (w / 2 - 12) - 8, k.C + 63, 16, 300 - 63 - 50); shape(c, '#3e2a1a', [[x + s * (w / 2 - 12), k.C + 63], [x + s * (w / 2 - 50), k.C + 63], [x + s * (w / 2 - 12), k.C + 100]]); }
      if (i % 2) {
        shape(c, '#d2a94f', [[x - 96, k.F], [x - 30, k.F - 62], [x + 10, k.F - 48], [x + 60, k.F]]);
        for (const [dx, dy] of [[36, 0], [84, 0], [60, -34]]) { c.fillStyle = '#c7a871'; c.beginPath(); c.ellipse(x + dx, k.F - 20 + dy, 30, 20, 0, 0, 6.3); c.fill(); box(c, '#8a6a3c', x + dx - 3, k.F - 44 + dy, 6, 7); }
      } else {
        jar(c, x - 62, k.F, 128, '#a5603a'); jar(c, x + 4, k.F, 92, '#b8713f'); jar(c, x + 62, k.F, 112, '#96542f');
      }
    },
  },

  // Repsträckarnas sal: open between its columns to the river and the fields.
  fields: {
    ...SEALED, stone: [208, 188, 150], mortar: '#6d6a50', frieze: '#c2b382', edge: '#6d6a50', band: '#3f8f6a', trim: '#f0e2b6', plinth: [156, 144, 106],
    rock: '#1c2426', seam: '#28322f', night: [40, 60, 64], glow: [196, 238, 222],
    sign(c, i, x, y) { c.beginPath(); c.moveTo(x - 29, y); c.quadraticCurveTo(x - 14, y - 8, x, y); c.quadraticCurveTo(x + 14, y + 8, x + 29, y); c.moveTo(x + 3.5, y); c.arc(x, y, 3.5, 0, 6.3); c.stroke(); },
    bay(c, { x, w, i }, k) {
      const ww = Math.min(w - 60, 280);
      opening(c, x, ww, k, '#cdb68c', (top, h) => {
        box(c, shade(c, 0, top, 0, 22, ['#2f7f95', '#a5d6c8', '#f6d7a0']), x - ww / 2, top, ww, 22 - top);
        disc(c, '#fff3c8', x - ww * .24, 2, 15);
        for (const [dx, s] of [[.2, 1], [.37, .6]]) shape(c, '#c79a6e', [[x + ww * dx - 46 * s, 22], [x + ww * dx, 22 - 44 * s], [x + ww * dx + 46 * s, 22]]);
        box(c, '#58aeb0', x - ww / 2, 22, ww, 26);
        c.fillStyle = 'rgba(255,255,255,.4)'; for (let j = 0; j < 6; j++) c.fillRect(x - ww / 2 + (j * 53 + k.t * 5 + i * 17) % ww, 26 + j * 3.6, 16, 1.4);
        box(c, '#86a558', x - ww / 2, 48, ww, 60);
        c.strokeStyle = 'rgba(60,90,40,.45)'; c.lineWidth = 1.4; c.beginPath(); for (let y = 58; y < 100; y += 9) { c.moveTo(x - ww / 2, y); c.lineTo(x + ww / 2, y + 3); } c.stroke();
        palm(c, x - ww * .38, 50, 1); palm(c, x - ww * .08, 49, .7);
        // the rope of twelve knots, pegged out as a right angle
        const a = [x - ww * .12, 90], b = [x + ww * .34, 90], d = [x + ww * .34, 58];
        line(c, '#f3e6bd', 2, [a, b, d, a]); for (const p of [a, b, d]) box(c, '#5a3d22', p[0] - 2, p[1] - 9, 4, 10);
      });
      // a papyrus column on either side
      for (const s of [-1, 1]) {
        const cx = x + s * (ww / 2 + 22);
        box(c, shade(c, cx - 11, 0, cx + 11, 0, ['#e2cfa2', '#cdb68c', '#9c8763']), cx - 11, k.C + 78, 22, SILL - k.C - 78);
        shape(c, '#d9c592', [[cx - 11, k.C + 78], [cx - 19, k.C + 52], [cx + 19, k.C + 52], [cx + 11, k.C + 78]]);
        box(c, '#3f8f6a', cx - 11, k.C + 82, 22, 4); box(c, '#2f5ea8', cx - 11, k.C + 90, 22, 3);
      }
    },
    light(c, { x, w }, k) { const ww = Math.min(w - 60, 280); daylight(c, x, ww, k, .95); k.spot(x, 10, 330, [[0, 'rgba(170,225,210,.55)'], [1, 'rgba(60,120,110,0)']]); },
  },

  // Vågens sal: the top of the pyramid, dark stone and gold under the night sky.
  scales: {
    ...SEALED, stone: [98, 104, 142], mortar: '#23263f', frieze: '#343a63', edge: '#8a6f33', ink: 'rgba(232,190,96,.85)', band: GOLD, trim: '#fff0b0', plinth: [72, 76, 108],
    rock: '#0e0f1c', seam: '#1b1d31', night: [20, 24, 60], glow: [156, 176, 255],
    sign(c, i, x, y) {
      c.beginPath();
      if (i % 2) for (let a = 0; a < 5; a++) { const u = a * Math.PI * .4 - Math.PI / 2; c.moveTo(x, y); c.lineTo(x + 11 * Math.cos(u), y + 11 * Math.sin(u)); }
      else { c.moveTo(x, y + 12); c.lineTo(x, y - 8); c.moveTo(x, y + 6); c.quadraticCurveTo(x - 9, y - 2, x, y - 12); c.quadraticCurveTo(x + 9, y - 2, x, y + 6); }
      c.stroke();
    },
    bay(c, { x, i }, k) {
      if (i % 2) return balance(c, x, k.F);
      opening(c, x, 96, k, '#8a6f33', (top, h) => {
        box(c, shade(c, 0, top, 0, SILL, ['#05061c', '#1a2058']), x - 48, top, 96, h);
        disc(c, '#f4f0d8', x + 14, top + 44, 12); disc(c, '#080a26', x + 20, top + 40, 11);
      });
    },
    light(c, { x, i }, k) {
      if (i % 2) return k.spot(x, k.F - 110, 170, [[0, 'rgba(255,214,130,.4)'], [1, 'rgba(120,80,20,0)']]);
      daylight(c, x, 96, k, .9); k.spot(x, 0, 260, [[0, 'rgba(130,155,255,.55)'], [1, 'rgba(30,40,120,0)']]);
    },
    glint(c, { x, i }, k) {
      if (i % 2) return;
      const top = TOP(k), h = SILL - top;
      for (let j = 0; j < 16; j++) { const a = .35 + .65 * Math.abs(Math.sin(k.t * (.6 + k.hash(j, i)) + j)); c.fillStyle = `rgba(220,230,255,${a})`; c.fillRect(x - 42 + 84 * k.hash(i + 3, j), top + 10 + (h - 20) * k.hash(j, i + 11), 1.8, 1.8); }
    },
  },
};
