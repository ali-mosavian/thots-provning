// The corridor of engine/scene.ts built in three dimensions and seen through the player's eyes.
// It offers the same interface, so the game cannot tell which of the two it is drawing on.
import type { Mood, Plan, Scene, SceneFx, SceneParts } from './types.ts';
import { clamp } from './clock.ts';
import { plan } from './scene.ts';
import { PACE, WALLX } from './scene/measures.ts';
import { flyMotes, launchMote } from './scene/particles.ts';
import { carryTorch, newTorch } from './scene/torch.ts';
import { createEyes } from './scene3d/eyes.ts';
import { raiseHall } from './scene3d/hall.ts';
import { DEPTH, FOV, REACH, SPAN } from './scene3d/measures.ts';
import { standsAs } from './scene3d/obstacles/index.ts';
import type { Placed } from './scene3d/obstacles/types.ts';
import { createOverlay, type Flat } from './scene3d/overlay.ts';
import { createRenderer, type Port } from './scene3d/renderer.ts';
import { createSite, type Play, type Site } from './scene3d/site.ts';
import { T } from './scene3d/three.ts';

/** A corridor as this scene holds it: the plan, what stands in it, and what is drawn flat over it. */
interface Hall extends Plan, Flat {
  site: Site;
  blocks: Placed[];
}

const UNLIT = 0.13; // how far the torch burns before it is lit
const MAX_STEP = 0.05; // a frame never moves the scene further than this many seconds
const BEAM_FADE = 0.6; // seconds Thot's beam lasts after it is aimed
const WIDE = 700; // a stage narrower than this is a phone
const MAX_DPR = 1.5;

const resting = (awake: boolean): SceneFx => ({
  scribe: awake ? 0.2 : 0,
  wall: 0,
  beyond: 0,
  trace: +awake,
  eye: +awake,
  summit: 0,
  veil: 0,
  dusk: 0,
});

export function createScene({ stage, canvas, clock, calm }: SceneParts): Scene {
  const port: Port = { W: 1, H: 1, DPR: 1 };
  const camera = new T.PerspectiveCamera(FOV, 1, 6, 7000);
  const renderer = createRenderer(canvas, camera);
  const eyes = createEyes(camera, port, calm);
  const overlay = createOverlay(stage, canvas, port, eyes.screen);
  const hooks: (() => void)[] = [];

  const play: Play = { torch: newTorch(UNLIT), fx: resting(false), torches: 3, eyes };
  let hall!: Hall; // raised by `build`, which the game calls before the first frame
  let awake = false;
  let then = 0;

  // The torch burns on from one corridor to the next.
  function build(way: readonly string[], mood: Mood = {}) {
    const laid = plan(way.map(standsAs), mood);
    play.torch = newTorch(play.torch.lit);
    play.fx = resting(awake);
    eyes.reset();

    hall?.site.dispose();
    const wide = port.W >= WIDE;
    const site = createSite(play, { wide, dark: !!mood.dark, bloom: renderer.bleeds(wide) });
    renderer.show(site.world, wide);
    const blocks = raiseHall(site, laid);

    hall = { ...laid, site, blocks, fx: play.fx, beam: { a: 0, el: null }, motes: [] };
  }

  function resize() {
    const r = stage.getBoundingClientRect();
    port.W = r.width;
    port.H = r.height;
    port.DPR = Math.min(MAX_DPR, window.devicePixelRatio || 1);

    renderer.resize(port);
    camera.aspect = port.W / port.H;
    camera.updateProjectionMatrix();
    overlay.resize();
  }

  function update(t: number, rdt: number) {
    const dt = Math.min(rdt, MAX_STEP);
    const { beam, motes } = hall;

    carryTorch(play.torch, hall, t, dt);
    eyes.update(play.torch, hall, rdt, dt);

    if (beam.a > 0) beam.a = Math.max(0, beam.a - rdt / BEAM_FADE);
    flyMotes(motes, dt);
    hooks.forEach(fn => fn());
  }

  function render(t: number) {
    const dt = clamp(t - then, 0, MAX_STEP);
    then = t;

    hall.site.live.forEach(fn => fn(t, dt));
    renderer.render(t);
    overlay.draw(t, hall);
  }

  const anchor = () => {
    const [x, y] = eyes.screen(WALLX + 8, 0, -DEPTH + 3);
    return { x, y, scale: eyes.screen(WALLX + 8, 1, -DEPTH + 3)[1] - y };
  };

  return {
    build,
    resize,
    update,
    render,
    sx: x => eyes.screen(x, 0)[0],
    sy: y => eyes.screen(eyes.cam.x + 400, y)[1],

    get doors() {
      return hall.doors;
    },
    get gate() {
      return hall.gate;
    },
    get torch() {
      return play.torch;
    },
    get fx() {
      return play.fx;
    },
    get cam() {
      return eyes.cam;
    },
    get aim() {
      return eyes.aim;
    },
    get size() {
      return { W: port.W, H: port.H, S: 1 };
    },
    get flight() {
      return hall.flight;
    },
    // nothing stands along the walls here
    get bays() {
      return [];
    },
    get awake() {
      return awake;
    },
    set awake(v) {
      awake = v;
    },

    // where Thot's writing ends on screen, and how many pixels a world unit is there
    anchor,
    scale: () => anchor().scale,
    onFrame(fn) {
      hooks.push(fn);
    },
    setTorches(n) {
      play.torches = n;
    },
    quake: eyes.quake,
    beamTo(el) {
      hall.beam.el = el;
      hall.beam.a = 1;
    },

    // the player already faces what lies ahead, so a look is a closer one
    look(_x, _y, z) {
      eyes.lookAhead(play.torch.x, z);
    },
    lookAtWall: eyes.lookAtWall,
    // The tablet is centred on screen, so the player holds the torch out into the gap to its left.
    // At a sealed obstacle the player first steps up to the signs on it until they fill the view;
    // the tablet rises out of them.
    frameBeside(width) {
      const { W, H } = port;
      const x = play.torch.x;
      const sealed = hall.blocks.find(b => b.o < 0.5 && b.x > x && b.x - x < 330) ?? null;
      const hand = ((Math.max(24, (W - width) / 4) - W / 2) * SPAN * REACH) / H;
      eyes.read(sealed, x, hand);
    },
    // the aim is read again after the walk: a corridor built meanwhile has a new one
    async walkTo(x, ms = Math.max(1300, (Math.abs(x - play.torch.x) / PACE) * 1000), ease) {
      eyes.aim.follow = true;
      await clock.tween(play.torch, 'x', x, ms, ease);
      eyes.aim.follow = false;
    },

    // a mote of light from one screen point to another; resolves when it lands
    fly: (x0, y0, x1, y1, c, s, delay = 0) => launchMote(hall.motes, x0, y0, x1, y1, c, s, delay),
  };
}
