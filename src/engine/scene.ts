// The corridor: a pyramid passage in cross-section, lit only by the torch. It draws its own state
// and knows nothing about tasks, sound or rules. World units; the wall carving is centred on WALLX.
import type { HallKit, Mood, Scene, SceneParts } from './types.ts';
import { context2d } from './brush.ts';
import { clamp } from './clock.ts';
import { createCamera, type Viewport } from './scene/camera.ts';
import { glyph } from './scene/carvings.ts';
import { buildCorridor, doorway, upright, type Corridor, type Frame } from './scene/corridor.ts';
import { flame } from './scene/flame.ts';
import { drawGlow, type Locate } from './scene/glow.ts';
import { createLightMap } from './scene/light.ts';
import { hash } from './scene/math.ts';
import { CEIL, FLOOR, PACE, WALLX } from './scene/measures.ts';
import { OBSTACLES } from './scene/obstacles/index.ts';
import * as particles from './scene/particles.ts';
import { planner, rise } from './scene/plan.ts';
import { carryTorch, newTorch } from './scene/torch.ts';
import { drawVeil } from './scene/veil.ts';
import { drawWorld } from './scene/world.ts';

// the carvings and measures are shared with the three-dimensional scene
export { BEAK, CEIL, EYE, FLOOR, LANDING, PACE, SHAFT, STEP, STRIDE, WALLX } from './scene/measures.ts';
export { glyph, ibis, ibisEye, sealMark, sunDisc } from './scene/carvings.ts';
export { hash } from './scene/math.ts';

/** Lays out a corridor: one obstacle for every name in `way`, then the gate and the stairs. Both scenes build from it. */
export const plan = planner(OBSTACLES);

const UNLIT = 0.13; // how far the torch burns before it is lit
const MAX_STEP = 0.05; // a frame never moves the scene further than this many seconds
const BEAM_FADE = 0.6; // seconds Thot's beam lasts after it is aimed
const PANEL = 400; // the width of Thot's wall

export function createScene({ stage, canvas, clock, calm }: SceneParts): Scene {
  const g = context2d(canvas);
  const light = createLightMap();
  const port: Viewport = { W: 0, H: 0, S: 1, DPR: 1 };
  const camera = createCamera(port, calm);
  const hooks: (() => void)[] = [];

  // what a hall is handed to draw with
  const kit: HallKit = {
    F: FLOOR,
    C: CEIL,
    t: 0,
    hash,
    glyph,
    flame: (x, y, s, lean, t) => flame(g, x, y, s, lean, t),
    spot: light.spot,
  };

  let corridor!: Corridor; // laid by `build`, which the game calls before the first frame
  let torch = newTorch(UNLIT);
  let torches = 3;
  let awake = false;

  const locate: Locate = el => {
    const r = el.getBoundingClientRect();
    const o = stage.getBoundingClientRect();
    return camera.toWorld(r.left - o.left + r.width / 2, r.top - o.top + r.height / 2);
  };
  const floorUnderTorch = () => corridor.ground(torch.x);

  // A corridor is the wall carving, one obstacle for every name in `way`, and the gate to the stairs.
  // The torch burns on from one corridor to the next.
  function build(way: readonly string[], mood: Mood = {}) {
    camera.reset();
    corridor = buildCorridor(plan(way, mood), mood, torch.lit, awake);
    torch = corridor.torch;
  }

  function resize() {
    const r = stage.getBoundingClientRect();
    port.DPR = Math.min(2, window.devicePixelRatio || 1);
    port.W = r.width;
    port.H = r.height;
    canvas.width = Math.round(port.W * port.DPR);
    canvas.height = Math.round(port.H * port.DPR);
    light.resize(port.W, port.H);
    port.S = clamp(port.H / 700, 0.62, 1.3);
  }

  // The world is drawn, darkened by the light map, and then what shines by itself is added: in that order.
  function render(t: number) {
    const { W, H, DPR } = port;
    const frame: Frame = { ...camera.lens(), t, torches, dpr: DPR, kit };
    const { k, ox, oy } = frame;
    const world = () => g.setTransform(DPR * k, 0, 0, DPR * k, DPR * ox, DPR * oy);
    const screen = () => g.setTransform(DPR, 0, 0, DPR, 0, 0);
    kit.t = t;

    world();
    g.globalCompositeOperation = 'source-over';
    drawWorld(g, corridor, frame);
    light.paint(corridor, frame);

    screen();
    g.globalCompositeOperation = 'multiply';
    g.drawImage(light.canvas, 0, 0, W, H);

    world();
    g.globalCompositeOperation = 'lighter';
    drawGlow(g, corridor, frame, locate);

    // rewards flying to the counters
    screen();
    g.globalCompositeOperation = 'lighter';
    particles.drawMotes(g, corridor.motes);

    g.globalCompositeOperation = 'source-over';
    const [doorX, doorY] = doorway(corridor);
    drawVeil(g, corridor, [camera.sx(doorX), camera.sy(doorY)], W, H);
  }

  function update(t: number, rdt: number) {
    const dt = Math.min(rdt, MAX_STEP);
    const { beam, embers, grit, motes, flight } = corridor;

    carryTorch(torch, corridor, t, dt);
    camera.update(torch.x, floorUnderTorch(), rise(flight, torch.x), rdt, dt);

    particles.shedTorchEmber(embers, torch, dt);
    if (beam.a > 0) {
      beam.a = Math.max(0, beam.a - rdt / BEAM_FADE);
      if (beam.a > 0.35) particles.shedBeamEmber(embers, beam.x, beam.y, dt);
    }
    particles.driftEmbers(embers, t, dt);
    particles.shedGrit(grit, upright(corridor));
    particles.dropGrit(grit, dt);
    particles.flyMotes(motes, dt);

    hooks.forEach(fn => fn());
  }

  const scene: Scene = {
    build,
    resize,
    update,
    render,
    sx: camera.sx,
    // a height given from outside is measured from the passage the player stands in
    sy: y => camera.sy(y + floorUnderTorch()),

    get doors() {
      return corridor.doors;
    },
    get gate() {
      return corridor.gate;
    },
    get torch() {
      return torch;
    },
    get fx() {
      return corridor.fx;
    },
    get cam() {
      return camera.cam;
    },
    get aim() {
      return camera.aim;
    },
    get size() {
      return { W: port.W, H: port.H, S: port.S };
    },
    get flight() {
      return corridor.flight;
    },
    get bays() {
      return corridor.bays;
    },
    get awake() {
      return awake;
    },
    set awake(v) {
      awake = v;
    },

    scale: camera.scale,
    // where Thot's writing ends on screen, and how many pixels a world unit is there
    anchor: () => ({ x: camera.sx(WALLX + 8), y: camera.sy(0), scale: camera.scale() }),
    onFrame(fn) {
      hooks.push(fn);
    },
    setTorches(n) {
      torches = n;
    },
    quake: camera.quake,
    beamTo(el) {
      corridor.beam.el = el;
      corridor.beam.a = 1;
    },

    look(x, y, z) {
      const { aim } = camera;
      aim.follow = false;
      aim.x = x;
      aim.y = y + floorUnderTorch();
      aim.z = z;
    },
    lookAtWall() {
      scene.look(WALLX, 0, Math.min(1.5, (port.W * 0.94) / (PANEL * port.S)));
    },
    // the tablet is centred on screen, so the camera puts the torch in the gap to its left
    frameBeside(width) {
      const { aim } = camera;
      const { W, S } = port;
      aim.follow = false;
      aim.x = torch.x + (W / 2 - Math.max(24, (W - width) / 4)) / (S * aim.z);
    },
    // the aim is read again after the walk: a corridor built meanwhile has a new one
    async walkTo(x, ms = Math.max(1300, (Math.abs(x - torch.x) / PACE) * 1000), ease) {
      camera.aim.follow = true;
      await clock.tween(torch, 'x', x, ms, ease);
      camera.aim.follow = false;
    },

    // a mote of light from one screen point to another; resolves when it lands
    fly: (x0, y0, x1, y1, c, s, delay = 0) =>
      particles.launchMote(corridor.motes, x0, y0, x1, y1, c, s, delay),
  };
  return scene;
}
