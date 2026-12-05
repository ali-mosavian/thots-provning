import type { MUSIC } from './audio.ts';
import type { HALLS } from './halls.ts';
import type { OBSTACLES } from './scene/obstacles/index.ts';

export type Ctx = CanvasRenderingContext2D;
export type Point = readonly [x: number, y: number];
export type Rgb = readonly [r: number, g: number, b: number];

// ---- clock ----

export type Ease = (u: number) => number;

export interface Clock {
  readonly t: number;
  tween<K extends PropertyKey, T extends Record<K, number>>(
    o: T,
    k: K,
    to: number,
    ms: number,
    ease?: Ease,
  ): Promise<void>;
  wait(ms: number): Promise<void>;
  tick(dt: number): void;
  clear(): void;
}

// ---- input ----

export type Direction = 'up' | 'down' | 'left' | 'right';
export type Via = 'pointer' | 'key';

/** What a listener is told with each intent. */
export interface Intents {
  digit: string;
  erase: void;
  advance: Via;
  move: Direction;
  pick: string;
  back: void;
  sound: void;
  open: string;
}

export interface Bus {
  on<K extends keyof Intents>(type: K, fn: (arg: Intents[K]) => void): () => void;
  /** The markup names intents too, so the sending end takes any name. */
  emit(type: string, arg?: string): void;
}

// ---- audio ----

export type MusicMode = keyof typeof MUSIC;

export interface Sfx {
  carve(): void;
  step(): void;
  wake(): void;
  thud(): void;
  chain(seconds: number): void;
  sand(seconds: number): void;
  chime(): void;
  rumble(seconds: number): void;
  coin(): void;
  ignite(): void;
  key(): void;
  pace(): void;
  foot(step: number): void;
  ascend(gapMs: number): void;
  out(): void;
}

export interface Audio {
  unlock(): void;
  sfx: Sfx;
  readonly on: boolean;
  readonly mode: MusicMode;
  music(mode: MusicMode): void;
  hush(quiet: boolean): void;
  toggle(): boolean;
}

// ---- store ----

export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface Store extends KeyValueStore {
  /** Settles once the account's copy is in, or cannot be had, or the wait is over. */
  ready: Promise<void>;
}

/** How two saved copies of one key become one. `any`: what is stored is parsed JSON, and each merge knows its own shape. */
export type Merge = (a: any, b: any) => unknown;

export interface RemoteDoc {
  get(): Promise<{ data(): { json?: string | null } | undefined }>;
  set(data: { json: string | null; t: number }): Promise<unknown>;
}

export interface RemoteDb {
  collection(path: string): { doc(name: string): RemoteDoc };
}

export interface RemoteUser {
  id(): Promise<string | null | undefined>;
}

/** The page's account, when it is given one: a database and the player it belongs to. */
export interface RemoteAccount {
  use?: {
    (name: 'db'): Promise<RemoteDb | null | undefined>;
    (name: 'user'): Promise<RemoteUser | null | undefined>;
  };
}

// ---- halls ----

export type HallName = keyof typeof HALLS;

/** A free stretch of wall: its middle, its width and its number along the passage. */
export interface Bay {
  x: number;
  w: number;
  i: number;
}

export type LightStop = readonly [offset: number, colour: string];
export type Spot = (x: number, y: number, r: number, stops: readonly LightStop[]) => void;

/** What a hall is handed to draw with: floor and ceiling, the scene's carvings, its fire and light, and the time. */
export interface HallKit {
  F: number;
  C: number;
  t: number;
  hash(i: number, j: number): number;
  glyph(c: Ctx, i: number, x: number, y: number, s: number): void;
  flame(x: number, y: number, s: number, lean: number, t: number): void;
  spot: Spot;
}

export interface Hall {
  stone: Rgb;
  mortar: string;
  course: number;
  brick: number;
  rock: string;
  seam: string;
  frieze: string;
  edge: string;
  ink: string;
  band: string;
  trim: string;
  plinth: Rgb;
  /** the colour of the dark */
  night: Rgb;
  /** the light of this hall, as it falls down the stairs that lead to it */
  glow: Rgb;
  /** one sign of the frieze, stroked in the colour the scene has set; they stand 58 apart */
  sign: (c: Ctx, i: number, x: number, y: number, kit: HallKit) => void;
  /** what stands in a bay, lit like the wall */
  bay: (c: Ctx, bay: Bay, kit: HallKit) => void;
  /** the light a bay gives, on the light map */
  light: (c: Ctx, bay: Bay, kit: HallKit) => void;
  /** what shines by itself in a bay */
  glint: (c: Ctx, bay: Bay, kit: HallKit) => void;
}

// ---- the plan of a corridor ----

export type ObstacleKind = keyof typeof OBSTACLES;

export interface Pit {
  from: number;
  to: number;
}

/** What every block of the plan has. o: 0 shut, 1 open. fire: how far its wall torches burn. */
interface Standing {
  x: number;
  w: number;
  o: number;
  seal: number;
  gold: number;
  fire: number;
  /** where its signs stand, always on the player's side of a pit */
  at: number;
  /** how far below the first stretch of passage it stands */
  depth: number;
}

export interface Obstacle extends Standing {
  kind: ObstacleKind;
  /** what its signs say, once known */
  numbers: number[] | null;
  /** what runs or turns before it opens */
  pour: number;
  /** how far its boat has carried the player */
  ride: number;
  n: number;
  pit: Pit | null;
  stones: number[];
}

export interface Gate extends Standing {
  kind: 'gate';
  ink: number;
  /** it carries the key, not a number */
  n?: undefined;
}

export type Block = Obstacle | Gate;

export interface Shaft {
  from: number;
  to: number;
  top: number;
  lifts: Obstacle[];
}

/** A level stretch of passage between two shafts. */
export interface Stretch {
  from: number;
  to: number;
  depth: number;
}

export interface Flight {
  foot: number;
  head: number;
  up: number;
  steps: number;
  door: { x: number; y: number };
}

export interface Plan {
  doors: Obstacle[];
  gate: Gate;
  shafts: Shaft[];
  stretches: Stretch[];
  /** how far below the first stretch the floor at x is, now */
  ground(x: number): number;
  /** where the lift of a shaft is, now */
  sunk(shaft: Shaft): number;
  flight: Flight;
}

/** dark: dead wall torches. hall: the look of the floor. above: that of the floor the stairs lead to. */
export interface Mood {
  dark?: boolean;
  hall?: HallName;
  above?: HallName;
}

// ---- scene ----

export interface Torch {
  x: number;
  y: number;
  lit: number;
  vx: number;
  px: number;
  lift: number;
  /** set by the game while something else carries the bearer */
  carried?: boolean;
}

export interface Camera {
  x: number;
  y: number;
  z: number;
}

export interface Aim extends Camera {
  follow: boolean;
}

/** summit: light from the next floor. veil: that light filling the view. dusk: the veil turning to night. */
export interface SceneFx {
  scribe: number;
  wall: number;
  beyond: number;
  trace: number;
  eye: number;
  summit: number;
  veil: number;
  dusk: number;
}

export interface SceneParts {
  stage: HTMLElement;
  canvas: HTMLCanvasElement;
  clock: Clock;
  calm: boolean;
}

export interface Scene {
  /** which of the two scenes this is; set where the scene is chosen */
  kind?: '2d' | '3d';
  build(way: readonly string[], mood?: Mood): void;
  resize(): void;
  update(t: number, dt: number): void;
  render(t: number): void;
  sx(x: number): number;
  /** a height given from outside is measured from the passage the player stands in */
  sy(y: number): number;
  readonly doors: Obstacle[];
  readonly gate: Gate;
  readonly torch: Torch;
  readonly fx: SceneFx;
  readonly cam: Camera;
  readonly aim: Aim;
  readonly size: { W: number; H: number; S: number };
  readonly flight: Flight;
  readonly bays: Bay[];
  awake: boolean;
  scale(): number;
  /** where Thot's writing ends on screen, and how many pixels a world unit is there */
  anchor(): { x: number; y: number; scale: number };
  onFrame(fn: () => void): void;
  setTorches(n: number): void;
  quake(v: number): void;
  beamTo(el: Element): void;
  look(x: number, y: number, z: number): void;
  lookAtWall(): void;
  frameBeside(width: number): void;
  walkTo(x: number, ms?: number, ease?: Ease): Promise<void>;
  /** a mote of light from one screen point to another, in the colour that starts `c`; resolves when it lands */
  fly(x0: number, y0: number, x1: number, y1: number, c: string, s: number, delay?: number): Promise<void>;
}
