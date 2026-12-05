// The corridor of engine/scene.js built in three dimensions and seen through the player's eyes.
// It offers the same interface, so the game cannot tell which of the two it is drawing on.
// World units and x are those of the flat scene; y points up here, so a flat y is −Y.
import { numerals } from './numerals.js';
import { clamp } from './clock.js';
import { WALLX, BEAK, EYE, STEP, LANDING, STRIDE, PACE, plan, hash, glyph, ibis, ibisEye, sealMark, sunDisc } from './scene.js';

const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error(`${src} kunde inte laddas`)); document.head.append(s); });
await script('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js');
const T = window.THREE;
// The passes that make light bleed. Without them the scene is drawn straight to the screen.
const EXTRAS = 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/';
const bloomable = await script(`${EXTRAS}postprocessing/EffectComposer.js`)
  .then(() => Promise.all(['shaders/CopyShader', 'shaders/LuminosityHighPassShader', 'postprocessing/RenderPass', 'postprocessing/ShaderPass', 'postprocessing/UnrealBloomPass'].map(f => script(`${EXTRAS}${f}.js`))))
  .then(() => true, e => { console.warn('Utan ljusblödning.', e); return false; });

// One unit is about a centimetre. The floor is HALF below the height the scene is drawn around and the ceiling ROOF above it;
// the hall is 2 × DEPTH wide and begins at START.
const HALF = 150, ROOF = 270, DEPTH = 190, START = -700, TALL = HALF + ROOF;
const FOV = 55, SPAN = 2 * Math.tan(FOV * Math.PI / 360);   // SPAN: how much of the world one unit of distance shows, top to bottom
const BEHIND = 70, REACH = 130, HAND = -46;   // the eyes are behind the player's place, the torch a reach ahead of them in the left hand
const NEAR = 190;   // how close the eyes come to a door to read the signs on it
const DEEP = 380;   // how far down a pit goes
// The obstacles this scene can build. Any other kind stands as a door here, so that every chamber stays playable in depth.
const BUILT = new Set(['door', 'bars', 'bridge', 'stones']);
// what lies at the bottom of a pit and lights it from below: water under a bridge, embers under the stones
const ABYSS = { bridge: { bed: 0x0c4a54, light: 0x2fb7c4 }, stones: { bed: 0xb5330b, light: 0xff6a22 } };
const rnd = (a, b) => a + Math.random() * (b - a);

const AROUND = { CylinderGeometry: g => Math.max(1, Math.round(g.parameters.radiusBottom * 6.3 / 150)), LatheGeometry: () => 2 };
// Lays a sheet on a mesh by size: one repeat covers tx by ty units whatever the shape, so every mesh shares one copy of each sheet.
function wrap(geo, [tx, ty], ox, oy, oz) {
  const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv, around = AROUND[geo.type]?.(geo);
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)), x = p.getX(i) + ox, y = p.getY(i) + oy, z = p.getZ(i) + oz;
    if (around) uv.setXY(i, uv.getX(i) * around, y / ty);
    else if (ax >= ay && ax >= az) uv.setXY(i, z / tx, y / ty); else if (ay >= az) uv.setXY(i, x / tx, z / ty); else uv.setXY(i, x / tx, y / ty);
  }
}

// Textures are drawn once with the flat scene's own carvings.
const sheets = {};
const painted = (w, h, draw) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'));
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8;
  return t;
};
const sheet = (name, w, h, draw) => sheets[name] ??= painted(w, h, draw);
// a copy of a sheet showing the part from (u, v) that is (ru, rv) large; kept, since every copy is its own image on the graphics card
const part = (t, u, v, ru, rv) => sheets[[t.uuid, u, v, ru, rv]] ??= (() => { const c = t.clone(); c.offset.set(u, v); c.repeat.set(ru, rv); c.needsUpdate = true; return c; })();
const rgb = (r, g, b, v) => `rgb(${r * v | 0},${g * v | 0},${b * v | 0})`;
// a wall from floor to ceiling, 1200 units long: frieze of signs, six courses, plinth with the lapis band
const wallSheet = () => {
  const t = sheet('wall', 2048, 716, g => {
    const course = (TALL - 100) / 6, foot = TALL - 50;
    g.scale(2048 / 1200, 716 / TALL);
    g.fillStyle = '#5a4933'; g.fillRect(0, 0, 1200, TALL);
    for (let j = 0; j < 6; j++) for (let i = -1; i < 11; i++) {
      const x = i * 120 + (j % 2) * 60, y = 50 + j * course;
      g.fillStyle = rgb(182, 157, 116, .9 + .2 * hash((i + 10) % 10, j)); g.fillRect(x + 1, y + 1, 118, course - 2); g.fillStyle = 'rgba(255,240,210,.16)'; g.fillRect(x + 1, y + 1, 118, 1.4);
    }
    g.fillStyle = '#a48b63'; g.fillRect(0, 0, 1200, 50); g.fillStyle = '#6b5539'; g.fillRect(0, 46, 1200, 2.5); g.fillRect(0, 5, 1200, 1.5);
    g.lineWidth = 2; g.lineCap = g.lineJoin = 'round';
    for (let i = 0; i < 20; i++) { const k = (hash(i, 9) * 8) | 0; g.strokeStyle = 'rgba(255,236,200,.22)'; glyph(g, k, i * 60 + 30.8, 26.8, 12); g.strokeStyle = 'rgba(62,44,24,.62)'; glyph(g, k, i * 60 + 30, 26, 12); }
    for (let i = 0; i < 8; i++) { g.fillStyle = rgb(140, 118, 84, .9 + .2 * hash(i, 5)); g.fillRect(i * 150 + 1, foot + 1, 148, 49); }
    g.fillStyle = '#2f5ea8'; g.fillRect(0, foot + 4, 1200, 6); g.fillStyle = '#d8a94a'; g.fillRect(0, foot + 12.5, 1200, 1.5);
  });
  t.offset.y = HALF / TALL;   // the sheet's foot at the floor
  return t;
};
// plain laid slabs, 300 by 200 units
const slabSheet = () => sheet('slab', 512, 512, g => {
  g.scale(512 / 300, 512 / 200); g.fillStyle = '#4a3c2c'; g.fillRect(0, 0, 300, 200);
  for (let j = 0; j < 2; j++) for (let i = -1; i < 2; i++) { g.fillStyle = rgb(168, 144, 106, .86 + .26 * hash((i + 2) % 2, j + 11)); g.fillRect(i * 150 + j * 75 + 1.5, j * 100 + 1.5, 147, 97); }
});
// the two kinds of laid stone, and the size one repeat of each covers
const LAID = { wall: [wallSheet, [1200, TALL]], slab: [slabSheet, [300, 200]] };
const stone = (kind, color = 0xffffff) => {
  const map = LAID[kind][0](), m = new T.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 1.6, color, roughness: .95, metalness: 0 });
  m.userData.tile = LAID[kind][1];
  return m;
};
// A hex colour is read as it looks on screen; an untextured stone given it raw would be far paler than the drawn stone beside it.
const plain = (color, map = null) => new T.MeshStandardMaterial({ color: new T.Color(color).convertSRGBToLinear(), map, roughness: .95, metalness: 0 });
// the dark that gathers where two surfaces meet
const shadeSheet = () => sheet('shade', 4, 64, g => { const r = g.createLinearGradient(0, 64, 0, 0); r.addColorStop(0, 'rgba(0,0,0,.7)'); r.addColorStop(.4, 'rgba(0,0,0,.25)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 4, 64); });
const markSheet = (name, r, draw) => sheet(name, 256, 256, g => { g.translate(128, 128); g.scale(r, r); g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round'; draw(g); });
// An obstacle's face, 380 by 300 units: a tablet of signs under its own mark. `lit` draws only the lines, in white, for their glow.
// Given numbers, the tablet says them in Egyptian numerals; without, its signs mean nothing.
const doorFace = (g, n, lit, numbers) => {
  g.scale(2, 2); g.translate(190, 150); g.lineCap = g.lineJoin = 'round';
  const carve = fn => { if (lit) { g.strokeStyle = g.shadowColor = '#fff'; g.shadowBlur = 10; fn(0); } else { g.strokeStyle = 'rgba(255,236,200,.28)'; fn(.9); g.strokeStyle = 'rgba(48,32,16,.8)'; fn(0); } };
  if (!lit) {
    g.fillStyle = '#7d6a4c'; g.fillRect(-190, -150, 380, 300);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) { g.fillStyle = rgb(176, 152, 112, .9 + .2 * hash(i + n, j + 30)); g.fillRect(-190 + i * 190 + 1.5, -150 + j * 100 + 1.5, 187, 97); }
    g.fillStyle = '#c3ad84'; g.fillRect(-92, -78, 184, 196);
  }
  carve(o => {
    g.lineWidth = 2.4; g.strokeRect(-92 + o, -78 + o, 184, 196); g.lineWidth = 1.2; g.strokeRect(-85 + o, -71 + o, 170, 182);
    g.save(); g.translate(o, 20 + o); const told = numbers && numerals(g, numbers, 150, 164); g.restore();
    g.lineWidth = 2.4;
    if (!told) for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) glyph(g, (hash(n * 7 + c, r + 20) * 8) | 0, -60 + c * 40 + o, -44 + r * 42 + o, 12);
    sealMark(g, { n }, o, -112 + o, 20);
  });
};
const doorSheet = (n, lit) => sheet(`door${n}${lit ? 'lit' : ''}`, 760, 600, g => doorFace(g, n, lit));
const sunSheet = () => markSheet('sun', 2.3, g => { g.lineWidth = 2.2; sunDisc(g, 0, 0, 7); });
const glowSheet = () => sheet('glow', 128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,246,214,.95)'); r.addColorStop(.2, 'rgba(255,190,90,.6)'); r.addColorStop(1, 'rgba(255,96,24,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
const moteSheet = () => sheet('mote', 32, 32, g => { const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); });

// The last pass: the film curve that brings bright light back into range, cool shadows against warm light, a darker rim, a little grain.
const GRADE = {
  uniforms: { tDiffuse: { value: null }, exposure: { value: .95 }, time: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float exposure, time; varying vec2 vUv;
    void main() {
      vec3 c = texture2D(tDiffuse, vUv).rgb * exposure;
      c = clamp(c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14), 0., 1.);
      float l = dot(c, vec3(.299, .587, .114));
      c = mix(c * vec3(.86, .97, 1.16), c * vec3(1.06, 1., .9), smoothstep(.03, .5, l));
      c = pow(c, vec3(1. / 2.2));
      vec2 q = vUv - .5; c *= 1. - .9 * dot(q, q);
      c += (fract(sin(dot(vUv + fract(time), vec2(12.9898, 78.233))) * 43758.5453) - .5) * .02;
      gl_FragColor = vec4(c, 1.);
    }`,
};

export function createScene({ stage, canvas, clock, calm }) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  renderer.outputEncoding = T.sRGBEncoding; renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const camera = new T.PerspectiveCamera(FOV, 1, 6, 7000), hooks = [];
  // Light is kept unclipped until the last pass, so what is brighter than white can bleed. That needs a float buffer.
  let composer = null, drawn = null, grade = null, bloom = false;
  if (bloomable && renderer.capabilities.isWebGL2 && renderer.extensions.get('EXT_color_buffer_float')) {
    composer = new T.EffectComposer(renderer, new T.WebGLMultisampleRenderTarget(4, 4, { type: T.HalfFloatType, format: T.RGBAFormat }));
    drawn = new T.RenderPass(new T.Scene(), camera); grade = new T.ShaderPass(GRADE);
    composer.addPass(drawn); composer.addPass(new T.UnrealBloomPass(new T.Vector2(4, 4), .5, .55, 2.1)); composer.addPass(grade);
  }
  // beam, rewards and the veil are drawn flat, over the world
  const over = document.createElement('canvas'), g = over.getContext('2d');
  over.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'; canvas.after(over);
  let W = 1, H = 1, DPR = 1, shake = 0, torches = 3, awake = false, world = null, live = [], pulse = 1, then = 0;
  let torch = { lit: .13 }, cam, ct, doors, gate, fx, beam, fly, flight, reading = null, eyeY = 14;
  let dark = false; const own = [];   // a dark chamber's wall torches wait to be lit; textures drawn for one build only
  const blocks = () => [...doors, gate];
  const rise = x => clamp((x - flight.foot) / STEP.w, 0, STEP.n) * STEP.h;
  const v3 = new T.Vector3();
  // where a point of the world is on screen; the flat scene's y, and z across the passage
  const screen = (x, y, z = 0) => { v3.set(x, -y, z).project(camera); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H]; };

  function build(way, mood = {}) {
    dark = !!mood.dark; way = way.map(kind => BUILT.has(kind) ? kind : 'door');
    torch = { x: 110, y: 34, lit: torch.lit, vx: 0, px: 110, lift: 0 };
    // x: the player's place. yaw: 0 looks down the passage, 1 faces Thot's wall from `back` units away. hand: the torch's place sideways
    cam = { x: 110, y: 0, z: 1, yaw: 0, back: 300, hand: HAND, tilt: 0 }; ct = { ...cam, follow: false };
    ({ doors, gate, flight } = plan(way, mood));
    fx = { scribe: awake ? .2 : 0, wall: 0, beyond: 0, trace: +awake, eye: +awake, summit: 0, veil: 0, dusk: 0 };
    beam = { a: 0, el: null }; fly = []; reading = null;
    raise();
  }

  // Everything that stands in the passage. Each part adds what must follow the game's state to `live`.
  function raise() {
    world?.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); own.splice(0).forEach(t => t.dispose());
    world = new T.Scene(); live = [];
    world.background = new T.Color(0x030208); world.fog = new T.FogExp2(0x030208, dark ? .001 : .0007);
    const { foot, head, up, door } = flight, len = foot - START, mid = (START + foot) / 2, wide = W >= 700;
    // a narrow screen is a phone: no shadows, no bleeding light, fewer lamps
    bloom = !!composer && wide; if (composer) drawn.scene = world;
    renderer.toneMapping = bloom ? T.NoToneMapping : T.ACESFilmicToneMapping; renderer.shadowMap.enabled = wide;
    const hot = v => bloom ? v : 1;   // how far above white a light source is drawn, where that can show
    const walls = stone('wall'), paving = stone('slab'), roof = stone('slab', 0x8f7a5c), slabs = stone('slab', 0xcbb692), shaft = stone('slab', 0x6b5b45), pale = stone('slab', 0xd9c7a0);
    const frame = plain(0x9d8765), pillar = plain(0xa8926c), bedrock = plain(0x211c28), clay = plain(0xb06a44), treads = plain(0xa8946f);
    const cy = (ROOF - HALF) / 2;   // the height of the hall's middle
    const iron = new T.MeshStandardMaterial({ color: 0x33271a, roughness: .7, metalness: .2 });
    const laid = (geo, mat, x, y, z) => { if (mat.userData.tile) wrap(geo, mat.userData.tile, x, y, z); return geo; };
    const put = (geo, mat, x, y, z, cast) => { const m = new T.Mesh(laid(geo, mat, x, y, z), mat); m.position.set(x, y, z); m.receiveShadow = true; m.castShadow = !!cast; world.add(m); return m; };
    const box = (w, h, d, mat, x, y, z, cast) => put(new T.BoxGeometry(w, h, d), mat, x, y, z, cast);
    const flat = (w, h, mat, x, y, z) => put(new T.PlaneGeometry(w, h), mat, x, y, z);
    const across = m => { m.rotation.y = -Math.PI / 2; return m; };
    const lamp = (color, reach, x, y, z) => { const l = new T.PointLight(color, 0, reach, 1.7); l.position.set(x, y, z); world.add(l); return l; };
    const mark = (map, color, size, blend = T.AdditiveBlending) => new T.Mesh(new T.PlaneGeometry(size, size), new T.MeshBasicMaterial({ map, color, transparent: true, opacity: 0, blending: blend, depthWrite: false }));
    const shadeM = new T.MeshBasicMaterial({ map: shadeSheet(), color: 0, transparent: true, depthWrite: false });
    const shade = (w, x, y, z, rx, ry, rz) => { const m = new T.Mesh(new T.PlaneGeometry(w, 60), shadeM); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); world.add(m); };
    const flame = size => { const s = new T.Sprite(new T.SpriteMaterial({ map: glowSheet(), blending: T.AdditiveBlending, depthWrite: false })); s.scale.set(size * .58, size, 1); return s; };

    world.add(new T.HemisphereLight(0x2c3358, 0x0b0806, .06));
    // the passage: both walls, ceiling, the rock above, the wall behind the start. The right-hand wall shows only from
    // inside, and the floor runs on beyond it, so the player can step back through it to see the whole of Thot's wall.
    for (const [z, turn] of [[-DEPTH, 0], [DEPTH, Math.PI]]) {
      const s = Math.sign(z);
      flat(len, TALL, walls, mid, cy, z).rotation.y = turn;
      shade(len, mid, -HALF + 30, z - s, 0, turn, 0); shade(len, mid, ROOF - 30, z - s, 0, turn, Math.PI);
    }
    flat(len, 2 * DEPTH + 40, roof, mid, ROOF, 20).rotation.x = Math.PI / 2;
    box(len, 900, 2 * DEPTH + 40, bedrock, mid, ROOF + 450.5, 20);
    flat(2 * DEPTH, TALL, pale, START, cy, 0).rotation.y = Math.PI / 2;
    // the floor is laid between the pits, and runs on unbroken outside the right-hand wall
    const pits = doors.filter(d => d.pit), clear = (x, by) => !pits.some(d => x > d.pit.from - by && x < d.pit.to + by);
    let from = START;
    for (const to of [...pits.map(d => d.pit), { from: foot, to: foot }]) {
      const w = to.from - from, cx = (from + to.from) / 2, span = flat(w, 2 * DEPTH, paving, cx, -HALF, 0);
      span.rotation.x = -Math.PI / 2; span.castShadow = true;   // or the torch would light a pit through the floor
      shade(w, cx, -HALF + 1, -DEPTH + 30, -Math.PI / 2, 0, Math.PI); shade(w, cx, -HALF + 1, DEPTH - 30, -Math.PI / 2, 0, 0);
      from = to.to;
    }
    flat(len, 1000, paving, mid, -HALF, DEPTH + 500).rotation.x = -Math.PI / 2;
    for (const { pit, kind } of pits) {
      const w = pit.to - pit.from, cx = (pit.from + pit.to) / 2, cy = -HALF - DEEP / 2;
      flat(w, DEEP, shaft, cx, cy, -DEPTH); flat(w, DEEP, shaft, cx, cy, DEPTH).rotation.y = Math.PI;
      across(flat(2 * DEPTH, DEEP, shaft, pit.to, cy, 0)); flat(2 * DEPTH, DEEP, shaft, pit.from, cy, 0).rotation.y = Math.PI / 2;
      flat(w, 2 * DEPTH, new T.MeshBasicMaterial({ color: new T.Color(ABYSS[kind].bed).multiplyScalar(hot(2.4)) }), cx, -HALF - DEEP, 0).rotation.x = -Math.PI / 2;
      const below = lamp(ABYSS[kind].light, 760, cx, -HALF - DEEP * .7, 0);
      live.push(t => { below.intensity = 2.2 + .4 * Math.sin(t * 1.3 + pit.from); });
    }
    // Columns against both walls, with a base and a flaring capital, and jars left at the foot of some.
    // None stands at a pit, in a doorway's wall, or before Thot's panel.
    const column = (x, z, r) => {
      put(new T.CylinderGeometry(r * .86, r, TALL - 78, 20), pillar, x, cy - 11, z, true);
      put(new T.CylinderGeometry(r * 1.2, r * 1.3, 28, 20), pillar, x, -HALF + 14, z, true);
      put(new T.CylinderGeometry(r * 1.55, r * .9, 34, 20), pillar, x, ROOF - 33, z, true);
      box(r * 3.3, 16, r * 3.3, pillar, x, ROOF - 8, z, true);
    };
    const jar = (x, z, s) => { const m = put(new T.LatheGeometry([[0, 0], [9, 0], [14, 7], [17, 21], [15, 34], [9, 45], [7, 51], [10, 57], [11, 59]].map(([r, y]) => new T.Vector2(r * s, y * s)), 16), clay, x, -HALF, z, true); m.rotation.y = x; };
    for (let x = 250, k = 0; x < gate.x - 120; x += 450, k++) {
      if (!clear(x, 50) || Math.abs(x - WALLX) < 290 || blocks().some(d => !d.pit && Math.abs(d.x - x) < 130)) continue;
      for (const s of [-1, 1]) column(x, s * (DEPTH - 30), 28);
      for (let j = 0; j < 3; j++) if (hash(k, j + 40) > .5 && Math.abs(x + j * 50 + 60 - WALLX) > 260) jar(x + (j - 1) * 50 + 110, -DEPTH + 34 + 30 * hash(k, j + 50), .9 + .8 * hash(k, j + 60));
    }

    // Torches in pairs: at the start, and at every obstacle, so the way goes from one pool of light to the next.
    // A pair burns as far as its obstacle's `fire`; the pair at the start follows the first obstacle.
    // A few lamps are moved to the pairs nearest the player; a lamp far enough to be moved has already faded out.
    const pairs = [];
    const sconces = (x, zs, of) => pairs.push({ x, of, fires: zs.map(z => {
      const f = flame(46);
      box(12, 8, 12, iron, x, 46, z, true); put(new T.CylinderGeometry(10, 4, 14, 10), iron, x, 56, z, true);
      f.position.set(x, 78, z); world.add(f); return f;
    }) });
    const sides = [-DEPTH + 12, DEPTH - 12];
    sconces(170, sides, blocks()[0]);
    for (const d of blocks()) sconces(d.x - (d.pit ? 170 : 40), sides, d);
    const lamps = Array.from({ length: wide ? 4 : 2 }, () => lamp(0xff9a48, 620, 0, 90, 0)), far = lamps.length / 2 * 900 - 80;
    live.push(t => {
      const near = cam.x + 300, order = pairs.filter(p => p.of.fire > .01).sort((a, b) => Math.abs(a.x - near) - Math.abs(b.x - near));
      lamps.forEach((l, i) => { const p = order[i]; l.intensity = p ? 1.25 * torch.lit * p.of.fire * clamp((far - Math.abs(p.x - near)) / 350) * (1 + .08 * Math.sin(t * 9 + p.x) + .05 * Math.sin(t * 23 + p.x)) : 0; if (p) l.position.x = p.x - 130; });
      for (const p of pairs) p.fires.forEach((f, i) => { const lit = torch.lit * p.of.fire, s = (1 + .1 * Math.sin(t * 12 + p.x + i) + .07 * Math.sin(t * 31 + p.x * 2 + i)) * Math.sqrt(lit); f.visible = lit > .01; f.scale.set(27 * s, 46 * s, 1); f.material.color.setScalar(hot(5) * lit); });
    });

    // Thot's wall: the carved panel, and the light that runs along the carving
    const panel = (draw, w = 800, h = 384) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const p = c.getContext('2d'), t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return { t, paint() { p.setTransform(1, 0, 0, 1, 0, 0); p.clearRect(0, 0, w, h); p.setTransform(2, 0, 0, 2, -(WALLX - 200) * 2, 192); p.lineCap = p.lineJoin = 'round'; draw(p); t.needsUpdate = true; } }; };
    const carved = panel(p => {
      p.fillStyle = '#dbc9a3'; p.fillRect(WALLX - 200, -96, 400, 192);
      p.strokeStyle = 'rgba(70,50,28,.55)'; p.lineWidth = 2; p.strokeRect(WALLX - 192, -88, 384, 176); p.lineWidth = 1; p.strokeRect(WALLX - 186, -82, 372, 164);
      p.lineWidth = 2; p.strokeStyle = 'rgba(74,52,28,.7)'; ibis(p, 1); ibisEye(p, 0);
    });
    carved.paint(); flat(400, 192, plain(0xffffff, carved.t), WALLX, 0, -DEPTH + 2);
    let traced = '';
    const lit = panel(p => { p.strokeStyle = '#8ff3e4'; p.shadowColor = '#5fe0cf'; p.shadowBlur = 14; p.lineWidth = 2.4; ibis(p, fx.trace); if (fx.eye > 0) ibisEye(p, fx.eye); });
    const glow = world.add(mark(lit.t, new T.Color(0xffffff).multiplyScalar(hot(1.8)), 1)).children.at(-1); glow.scale.set(400, 192, 1); glow.position.set(WALLX, 0, -DEPTH + 3);
    const eyeLamp = lamp(0x5fe0cf, 520, WALLX + EYE[0], -EYE[1], -DEPTH + 70), wallLamp = lamp(0xffdca0, 760, WALLX, 0, -DEPTH + 170);
    live.push(() => {
      const key = fx.trace.toFixed(3) + fx.eye.toFixed(2); if (key != traced) { traced = key; lit.paint(); }
      glow.material.opacity = clamp(fx.scribe * (.8 + .2 * pulse)); eyeLamp.intensity = 1.5 * fx.scribe * fx.trace * pulse; wallLamp.intensity = 1.3 * fx.wall;
    });

    // grit: what falls and drifts when stone moves
    const GRIT = 320, gp = new Float32Array(GRIT * 3).fill(-9999), gv = new Float32Array(GRIT * 3), gritGeo = new T.BufferGeometry();
    let gi = 0;
    gritGeo.setAttribute('position', new T.BufferAttribute(gp, 3));
    const grit = new T.Points(gritGeo, new T.PointsMaterial({ map: moteSheet(), color: 0xc9b08a, size: 9, transparent: true, opacity: .5, depthWrite: false })); grit.frustumCulled = false; world.add(grit);
    const puff = (x, y, z, vx, vy, vz) => { const i = gi++ % GRIT * 3; gp[i] = x; gp[i + 1] = y; gp[i + 2] = z; gv[i] = vx; gv[i + 1] = vy; gv[i + 2] = vz; };
    live.push((t, dt) => {
      for (let i = 0; i < GRIT * 3; i += 3) if (gp[i + 1] > -9000) {
        gv[i + 1] -= 190 * dt; gp[i] += gv[i] * dt; gp[i + 1] += gv[i + 1] * dt; gp[i + 2] += gv[i + 2] * dt;
        if (gp[i + 1] < -HALF - DEEP) gp[i + 1] = -9999;
      }
      gritGeo.attributes.position.needsUpdate = true;
    });
    const moving = d => d.o > .01 && d.o < .99;

    // What stands in the way. Each kind carries a face of signs, alight while sealed and while read, and sets where that face is.
    const group = (x, y = 0) => { const grp = new T.Group(); grp.position.set(x, y, 0); world.add(grp); return grp; };
    const solid = (grp, geo, mat, x, y, z) => { const m = new T.Mesh(laid(geo, mat, x + grp.position.x, y, z), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; grp.add(m); return m; };
    // The signs of obstacle d on a face w by h that looks back at the player; `piece` is the part of the door sheet it shows, in sheet units.
    const signs = (grp, d, w, h, x, y, piece = [0, 0, 380, 300]) => {
      const crop = [piece[0] / 380, 1 - piece[3] / 300, (piece[2] - piece[0]) / 380, (piece[3] - piece[1]) / 300], cut = t => part(t, ...crop);
      const layer = (mat, out) => { const m = across(new T.Mesh(new T.PlaneGeometry(w, h), mat)); m.position.set(x - out, y, 0); m.receiveShadow = true; grp.add(m); return m.material; };
      const glowing = color => layer(new T.MeshBasicMaterial({ map: cut(doorSheet(d.n ?? 0, true)), color: new T.Color(color).multiplyScalar(hot(2)), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }), 1.2);
      const carving = cut(doorSheet(d.n ?? 0));
      const carved = layer(new T.MeshStandardMaterial({ map: carving, bumpMap: carving, bumpScale: 2.4, roughness: .95 }), .6);
      const seal = glowing(0x5fe0cf), gold = glowing(0xffd27a);
      // once the obstacle's numbers are known its face is drawn again, saying them
      const face = lit => { const t = painted(760, 600, g => doorFace(g, d.n ?? 0, lit, d.numbers)); t.offset.set(crop[0], crop[1]); t.repeat.set(crop[2], crop[3]); own.push(t); return t; };
      let read = 0, said = null;
      live.push(() => { if (d.numbers && d.numbers != said) { said = d.numbers; carved.map = carved.bumpMap = face(false); seal.map = gold.map = face(true); }
        read += ((d === reading) - read) * .06; seal.opacity = clamp(Math.max(d.seal * pulse * .5, read * .8, d.ink ?? 0)); gold.opacity = clamp(d.gold); });
    };
    // A wall across the hall with a doorway `ow` wide and `oh` high, trimmed with jambs and a lintel.
    const partition = (d, thick, ow, oh) => {
      for (const s of [-1, 1]) { box(thick, TALL, DEPTH - ow / 2, walls, d.x, cy, s * (DEPTH + ow / 2) / 2, true); box(thick + 18, oh, 24, frame, d.x, -HALF + oh / 2, s * (ow / 2 + 12), true); }
      box(thick, TALL - oh, ow, walls, d.x, ROOF - (TALL - oh) / 2, 0, true); box(thick + 18, 28, ow + 48, frame, d.x, -HALF + oh + 14, 0, true);
    };
    // Opening slides it out of the way: up into the wall above, or down with a negative `by`. Stone on stone sheds dust.
    const slides = (grp, d, by) => {
      const y = grp.position.y, top = by > 0 ? y + by / 2 : 0, reach = by > 0 ? 100 : 110; d.slide = by;
      live.push(() => {
        grp.position.y = y + d.o * by;
        if (moving(d)) for (let i = 0; i < 2; i++) puff(grp.position.x + rnd(-22, 22), by > 0 && i ? top : -HALF + 6, rnd(-reach, reach), rnd(-14, 14), by > 0 && i ? rnd(-50, 0) : rnd(10, 60), rnd(-14, 14));
      });
    };
    // A slab in a doorway, drawn up into the wall above it. The signs are centred at the height of the eyes' zero.
    const slab = (thick, ow, oh, piece) => d => {
      const grp = group(d.x, -HALF + oh / 2); d.face = d.x - 15;
      solid(grp, new T.BoxGeometry(30, oh, ow), slabs, 0, 0, 0); signs(grp, d, piece[2] - piece[0], piece[3] - piece[1], -15, HALF - oh / 2, piece);
      partition(d, thick, ow, oh); slides(grp, d, oh + 4);
    };
    const stand = {
      door: slab(50, 220, 290, [80, 5, 300, 295]), gate: slab(64, 280, 330, [50, 0, 330, 300]),
      // a grating one can see through, with the signs on a plate hung on it
      bars(d) {
        const grp = group(d.x, -5); d.face = d.x - 20;
        for (let z = -100; z <= 100; z += 25) solid(grp, new T.CylinderGeometry(5, 5, 290, 8), iron, 0, 0, z);
        for (const y of [-100, 116]) solid(grp, new T.CylinderGeometry(4, 4, 216, 8), iron, 0, y, 0).rotation.x = Math.PI / 2;
        solid(grp, new T.BoxGeometry(14, 208, 196), slabs, -13, -9, 0); signs(grp, d, 196, 208, -20, -9, [92, 66, 288, 274]);
        partition(d, 50, 220, 290); slides(grp, d, 294);
      },
      // A drawbridge standing on end at the brink, the chasm showing past its sides. The signs are on the side that
      // becomes the roadway: it falls away from the player on two chains, and lands in a cloud of dust.
      bridge(d) {
        const L = d.pit.to - d.pit.from, grp = group(d.at, -HALF), up = new T.Vector3(0, 1, 0), a = new T.Vector3(), b = new T.Vector3();
        let down = false;
        d.face = d.at;
        solid(grp, new T.BoxGeometry(18, L, 260), slabs, 9, L / 2, 0); signs(grp, d, 240, 300, 0, HALF, [70, 0, 310, 300]);
        const chains = [-1, 1].map(s => solid(world, new T.CylinderGeometry(1.8, 1.8, 1, 6), iron, 0, 0, s * 118));
        live.push(() => {
          const turn = d.o * Math.PI / 2;
          grp.rotation.z = -turn;
          for (const c of chains) {
            a.set(d.at + 90, ROOF, c.position.z); b.set(d.at + (L - 14) * Math.sin(turn), -HALF + (L - 14) * Math.cos(turn), c.position.z);
            c.scale.y = a.distanceTo(b); c.quaternion.setFromUnitVectors(up, b.clone().sub(a).normalize()); c.position.copy(a).add(b).multiplyScalar(.5);
          }
          if (d.o >= 1 && !down) for (let i = 0; i < 90; i++) puff(d.pit.to + rnd(-30, 30), -HALF + 4, rnd(-130, 130), rnd(-60, 90), rnd(30, 170), rnd(-40, 40));
          down = d.o >= 1;
        });
      },
      // A pit of embers. The signs are on a standing stone at the brink, which sinks into the pit as the stones to cross on rise.
      stones(d) {
        const grp = group(d.at + 13, -18); d.face = d.at;
        solid(grp, new T.BoxGeometry(26, 264, 236), slabs, 0, 0, 0); signs(grp, d, 236, 264, -13, 0, [72, 18, 308, 282]);
        slides(grp, d, -300);
        const tops = d.stones.map(x => box(60, DEEP, 180, slabs, x, 0, 0, true));
        live.push(() => tops.forEach((m, i) => {
          const p = clamp(d.o * 2 - i * .5);
          m.position.y = -HALF - DEEP / 2 - 250 * (1 - p * p * (3 - 2 * p));
          if (p > .02 && p < .98) puff(m.position.x + rnd(-30, 30), m.position.y + DEEP / 2, rnd(-90, 90), rnd(-20, 20), rnd(20, 70), rnd(-20, 20));
        }));
      },
    };
    for (const d of blocks()) stand[d.kind](d);
    const sealLamp = lamp(0x5fe0cf, 520, 0, 0, 0), beyond = lamp(0xffd9a0, 1000, gate.x + 330, 60, 0);
    live.push(() => {
      const b = blocks().reduce((a, d) => Math.max(d.seal, d.gold, d.ink ?? 0) > Math.max(a.seal, a.gold, a.ink ?? 0) ? d : a), v = Math.max(b.seal, b.gold, b.ink ?? 0);
      sealLamp.position.set(b.face - 67, 4 + b.o * (b.slide ?? 0), 0); sealLamp.color.set(b.gold > b.seal ? 0xffd27a : 0x5fe0cf); sealLamp.intensity = 1.6 * v;
      beyond.intensity = 1.5 * fx.beyond;
    });

    // the way up: steps under a stepped ceiling, the landing, and the doorway to the next floor
    const run = LANDING + 200, top = -HALF + up;
    for (let k = 0; k < STEP.n; k++) {
      const x = foot + (k + .5) * STEP.w, h = (k + 1) * STEP.h;
      box(STEP.w, h, 2 * DEPTH, treads, x, -HALF + h / 2, 0, true);
      box(STEP.w, 500, 2 * DEPTH, roof, x, ROOF + h + 250, 0);   // the rock over the flight, so the ceiling is not a row of loose beams
    }
    box(run, up, 2 * DEPTH, treads, head + run / 2, -HALF + up / 2, 0);
    box(run, 500, 2 * DEPTH, roof, head + run / 2, ROOF + up + 250, 0);
    for (const z of [-DEPTH, DEPTH]) flat(head + run - foot, up + TALL, pale, (foot + head + run) / 2, -HALF + (up + TALL) / 2, z).rotation.y = z > 0 ? Math.PI : 0;
    // the landing ends in a wall with the doorway to the next floor, straight ahead of the climber
    const end = door.x + 120;
    across(flat(2 * DEPTH, TALL, pale, end, top + TALL / 2, 0));
    const light = across(flat(112, 224, new T.MeshBasicMaterial({ color: 0xfff1d0 }), end - 3, top + 112, 0));
    for (const s of [-1, 1]) box(26, 246, 22, frame, end - 13, top + 123, s * 67);
    box(30, 26, 188, frame, end - 15, top + 259, 0);
    const sun = across(world.add(mark(sunSheet(), new T.Color(0xffd27a).multiplyScalar(hot(1.8)), 256 / 2.3)).children.at(-1)); sun.position.set(end - 31, top + 259, 0);
    const summit = lamp(0xfff0cc, 1500, end - 150, top + 130, 0);
    live.push(() => { light.material.color.setScalar((.22 + .78 * fx.summit) * hot(2.4)).multiply(new T.Color(0xfff1d0)); sun.material.opacity = fx.summit; summit.intensity = 2.6 * fx.summit; });

    // the torch the player holds out to the left, and the dust that drifts in its light. No hand is drawn: the one tried looked wrong.
    const fire = new T.PointLight(0xffac68, 0, dark ? 640 : 820, 1.4); world.add(fire);
    if (wide) { fire.castShadow = true; fire.shadow.mapSize.set(1024, 1024); fire.shadow.camera.near = 8; fire.shadow.camera.far = 820; fire.shadow.bias = -.004; fire.shadow.radius = 3; }
    const held = new T.Group(); world.add(held);
    const piece = (geo, color, y) => { const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color, roughness: .9 })); m.position.y = y; held.add(m); };
    const blaze = flame(26); held.add(blaze);
    piece(new T.CylinderGeometry(1.7, 2.3, 90, 10), 0x3a2414, -39);   // the shaft runs down out of view
    piece(new T.CylinderGeometry(4.2, 3, 12, 12), 0x1d1410, 12);     // the wrapped head the flame sits on
    const motes = new Float32Array(240 * 3).map((_, i) => i % 3 == 0 ? rnd(-520, 520) : i % 3 == 1 ? rnd(-140, 140) : rnd(-DEPTH, DEPTH + 60));
    const dustGeo = new T.BufferGeometry(); dustGeo.setAttribute('position', new T.BufferAttribute(motes, 3));
    const dust = new T.Points(dustGeo, new T.PointsMaterial({ map: glowSheet(), color: 0xffdcaa, size: 5, transparent: true, opacity: .4, blending: T.AdditiveBlending, depthWrite: false })); world.add(dust);
    let close = 0;   // held this near a door the flame would bleach the signs, so its light is damped
    live.push(t => {
      close += (!!reading - close) * .06;
      const flick = 1 + .05 * Math.sin(t * 11) + .04 * Math.sin(t * 17.3 + 1) + .03 * Math.sin(t * 29.1), y = -torch.y;
      const tx = cam.x - BEHIND + REACH, ty = eyeY - 22;
      held.position.set(tx, ty, cam.hand); held.visible = cam.yaw < .2;   // lowered while the player looks at Thot's wall
      fire.position.set(tx, ty + 24, cam.hand); fire.intensity = 1.85 * (1 - .5 * close) * flick * torch.lit * (.52 + .16 * torches);
      const s = (.55 + .45 * Math.sqrt(torch.lit)) * (.8 + .07 * torches) * flick;
      blaze.position.set(-clamp(torch.vx / 260, -1, 1) * 3, 24, 0); blaze.scale.set(15 * s, 26 * s, 1); blaze.material.color.setScalar(hot(4.5));
      dust.position.set(torch.x + 300, y - 20 + Math.sin(t * .31) * 8, Math.sin(t * .23) * 14); dust.rotation.y = Math.sin(t * .05) * .1; dust.material.opacity = .42 * torch.lit;
    });
  }

  function resize() {
    const r = stage.getBoundingClientRect(); W = r.width; H = r.height; DPR = Math.min(1.5, window.devicePixelRatio || 1);
    renderer.setPixelRatio(DPR); renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
    over.width = Math.round(W * DPR); over.height = Math.round(H * DPR);
    if (composer) { composer.setPixelRatio(DPR); composer.setSize(W, H); }
  }
  // The player's eyes: behind the torch, at head height, looking down the passage and up the stairs while on them.
  // cam.yaw turns them to Thot's wall and steps them back until the whole panel shows.
  function aim(jx = 0, jy = 0) {
    const w = cam.yaw, x = cam.x - BEHIND * (1 - w), gait = torch.y - 34 + rise(torch.x), eye = 14 + rise(x + 50) - gait * .6;
    const slope = rise(x + 330) - rise(x + 50), fov = FOV / cam.z;
    eyeY = eye;
    // on level ground the head dips and sways with every stride
    const level = calm || torch.x > flight.foot ? 0 : clamp(Math.abs(torch.vx) / 180) * (1 - w), stride = torch.x / STRIDE * Math.PI, bob = -Math.abs(Math.sin(stride)) * 3 * level, sway = Math.cos(stride) * 2 * level;
    if (camera.fov != fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
    camera.position.set(x + jx, eye * (1 - w) - cam.y * w + jy + bob, (cam.back - DEPTH) * w + sway);
    camera.lookAt(x + 600 * (1 - w), (eye - 30 + slope * 1.6 - 170 * cam.tilt) * (1 - w) - cam.y * w, -DEPTH * w);
    camera.updateMatrixWorld(); camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
  }

  function update(t, rdt) {
    const dt = Math.min(rdt, .05);
    torch.vx = (torch.x - torch.px) / Math.max(dt, .001); torch.px = torch.x;
    const k = (torch.x - flight.foot) / STEP.w, tread = k > 0 && k < STEP.n ? Math.abs(Math.sin(Math.PI * k)) * 7 : 0;
    torch.y = 34 - rise(torch.x) - tread - torch.lift + Math.sin(t * 1.7) * 5;
    if (ct.follow) { reading = null; Object.assign(ct, { x: torch.x, y: 0, z: 1, yaw: 0, hand: HAND }); }
    // the eyes drop to a pit that has begun to open ahead or lies underfoot
    const eyes = cam.x - BEHIND; ct.tilt = +doors.some(d => d.pit && d.o > 0 && d.pit.to > eyes && d.pit.from - eyes < 300);
    const a = 1 - Math.exp(-rdt * 2.3); for (const key of ['x', 'y', 'z', 'yaw', 'back', 'hand', 'tilt']) cam[key] += (ct[key] - cam[key]) * a;
    shake *= Math.exp(-dt * 1.2);
    aim(calm ? 0 : (Math.random() - .5) * shake * 7, calm ? 0 : (Math.random() - .5) * shake * 7);
    if (beam.a > 0) beam.a = Math.max(0, beam.a - rdt / .6);
    for (let i = fly.length - 1; i >= 0; i--) { const f = fly[i]; f.t += dt; if (f.t >= f.d + .15) { fly.splice(i, 1); f.done(); } }
    hooks.forEach(fn => fn());
  }

  function render(t) {
    const dt = clamp(t - then, 0, .05); then = t;
    pulse = .7 + .3 * Math.sin(t * 2.4);
    live.forEach(fn => fn(t, dt));
    if (bloom) { grade.uniforms.time.value = t; composer.render(); } else renderer.render(world, camera);
    g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
    // the beam from the beak tip that writes each digit
    if (beam.a > .01 && beam.el) {
      const r = beam.el.getBoundingClientRect(), o = stage.getBoundingClientRect(), [ox, oy] = screen(WALLX + BEAK[0], BEAK[1], -DEPTH + 3), x = r.left - o.left + r.width / 2, y = r.top - o.top + r.height / 2;
      g.save(); g.globalAlpha = beam.a * (.82 + .18 * Math.sin(t * 43)); g.lineCap = 'round'; g.beginPath(); g.moveTo(ox, oy); g.lineTo(x, y);
      g.strokeStyle = 'rgba(120,240,225,.3)'; g.lineWidth = 9; g.stroke(); g.strokeStyle = '#fff7dc'; g.shadowColor = '#ffd27a'; g.shadowBlur = 14; g.lineWidth = 1.8; g.stroke();
      for (const [px, py, rr] of [[x, y, 26], [ox, oy, 13]]) { const gr = g.createRadialGradient(px, py, 0, px, py, rr); gr.addColorStop(0, 'rgba(255,246,214,.9)'); gr.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = gr; g.fillRect(px - rr, py - rr, 2 * rr, 2 * rr); }
      g.restore();
    }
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
      const [X, Y] = screen(flight.door.x + 120, HALF - flight.up - 120), c = [255, 243, 214].map((v, i) => v + ([6, 5, 10][i] - v) * fx.dusk | 0).join(',');
      const gr = g.createRadialGradient(X, Y, 0, X, Y, Math.hypot(W, H) * (.12 + fx.veil));
      gr.addColorStop(0, `rgba(${c},${clamp(fx.veil * 1.6)})`); gr.addColorStop(1, `rgba(${c},${fx.veil * fx.veil})`);
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
    }
  }

  const api = {
    build, resize, update, render,
    sx: x => screen(x, 0)[0], sy: y => screen(cam.x + 400, y)[1],
    get doors() { return doors; }, get gate() { return gate; }, get torch() { return torch; }, get fx() { return fx; }, get cam() { return cam; }, get aim() { return ct; },
    get size() { return { W, H, S: 1 }; }, get flight() { return flight; },
    get awake() { return awake; }, set awake(v) { awake = v; },
    anchor() { const [x, y] = screen(WALLX + 8, 0, -DEPTH + 3); return { x, y, scale: screen(WALLX + 8, 1, -DEPTH + 3)[1] - y }; },
    scale: () => api.anchor().scale,
    onFrame: fn => hooks.push(fn),
    setTorches(n) { torches = n; },
    quake(v) { shake = v; },
    beamTo(el) { beam.el = el; beam.a = 1; },
    // the player already faces what lies ahead, so a look is a closer one
    look(x, y, z) { Object.assign(ct, { follow: false, x: torch.x, y: 0, z, yaw: 0, hand: HAND }); },
    // straight on, as close as shows the whole panel
    lookAtWall() { Object.assign(ct, { follow: false, x: WALLX, y: 0, z: 1, yaw: 1, back: Math.max(400 / .94 / (SPAN * camera.aspect), 192 / .44 / SPAN) }); },
    // The tablet is centred on screen, so the player holds the torch out into the gap to its left. At a sealed obstacle
    // the player first steps up to the signs on it until they fill the view; the tablet rises out of them.
    frameBeside(width) {
      reading = blocks().find(b => b.o < .5 && b.x > torch.x && b.x - torch.x < 330) ?? null;
      Object.assign(ct, { follow: false, x: reading ? reading.face - NEAR + BEHIND : torch.x, y: 0, z: 1, yaw: 0, hand: (Math.max(24, (W - width) / 4) - W / 2) * SPAN * REACH / H });
    },
    async walkTo(x, ms = Math.max(1300, Math.abs(x - torch.x) / PACE * 1000), ease) { ct.follow = true; await clock.tween(torch, 'x', x, ms, ease); ct.follow = false; },
    fly(x0, y0, x1, y1, c, s, delay = 0) {
      return new Promise(done => fly.push({ x0, y0, x1, y1, cx: (x0 + x1) / 2 + (Math.random() - .5) * 180, cy: Math.min(y0, y1) - 60 - Math.random() * 90, t: -delay, d: .9 + Math.random() * .3, c, s, done }));
    },
  };
  return api;
}
