// What the UI's factories return, and what the UI asks of the game without importing it.
import type { Direction, Point } from '../engine/types.ts';
import type { Col, Picture, Problem, Vals } from '../math/types.ts';

// ---- board ----

// The stone tablet, whose boxes are buttons, or Thot's wall.
export type Skin = 'slab' | 'wall';

export interface Board {
  el: HTMLElement;
  // null until a problem is shown
  readonly problem: Problem | null;
  readonly vals: Vals;
  readonly sel: string | null;
  // the box of an id of the problem shown
  cell(id: string): HTMLElement;
  // what stands written from the start, in the order it is drawn
  shown(): HTMLElement[];
  rules(): HTMLElement[];
  show(p: Problem): void;
  // Shrinks the unit until the sheet fits; returns the factor.
  fit(unit: number, maxW: number, maxH: number): number;
  set(id: string, v: string | number): void;
  clear(id: string): void;
  select(id: string | null): void;
  ring(col?: Col | null): void;
  focus(col?: Col | null): void;
  flag(ids: readonly string[], cls: string, stagger?: number): void;
  unflag(ids: readonly string[], cls: string): void;
  neighbor(dir: Direction): string | null;
}

// ---- screen ----

// How much room a sheet may take on the tablet, and the unit it starts from.
export interface Room {
  w: number;
  h: number;
  unit: number;
}

export interface Screen {
  touch: boolean;
  slab: HTMLElement;
  sheet: HTMLElement;
  wall: HTMLElement;
  map: HTMLElement;
  vault: HTMLElement;
  goldAt(): Point;
  keyAt(): Point;
  say(text: string, tip?: boolean): void;
  hint(on: boolean): void;
  picture(p?: Picture | null): void;
  input(on: boolean): void;
  tablet(on: boolean): void;
  keys(on: boolean): void;
  readonly solving: boolean;
  room(): Room;
  place(text: string): void;
  torches(n: number): void;
  gold(n: number, bump?: boolean): void;
  key(on: boolean): void;
  sound(on: boolean): void;
  back(on: boolean): void;
  title(on: boolean): void;
  loading(on: boolean): void;
  card(head: string, text: string, button: string, won?: string): void;
  reset(): void;
}

// ---- map ----

export interface MapRoom {
  id: string;
  title: string;
  skill?: string;
}

export interface MapLevel {
  id: string;
  name: string;
  title: string;
  hall: string;
  lure: string;
  // what the trial is played for
  prize: string;
  side: readonly MapRoom[];
  chambers: readonly MapRoom[];
  trial: MapRoom;
}

// How a skill stands: right at the first try in the last tries, when it was last met, when it is due.
export interface SkillStanding {
  right: number;
  of: number;
  seen?: number;
  due: number;
}

export interface MapProgress {
  isDone(id: string): boolean;
  stars(room: MapRoom): number;
  skill(id: string): SkillStanding | null;
}

// What stands beside a room's name instead of its stars, by room id.
export type MapNotes = Readonly<Partial<Record<string, string>>>;

export interface MapView {
  readonly open: boolean;
  // Each resolves with the id of the button opened.
  choose(level: MapLevel, progress: MapProgress, notes?: MapNotes, above?: MapLevel): Promise<string>;
  floors(levels: readonly MapLevel[], progress: MapProgress, here: string): Promise<string>;
  report(levels: readonly MapLevel[], progress: MapProgress, now?: number): Promise<string>;
}

// ---- vault ----

// How what was typed was judged.
export type Verdict = '' | 'ok' | 'bad' | 'shown';

export interface VaultView {
  // `stone` gives the look of each fact's stone
  show(stone: (key: string) => string): void;
  hide(): void;
  paint(key: string, look: string, shine?: boolean): void;
  ask(a: number, b: number, key: string): void;
  typed(text: string | number, how?: Verdict): void;
  rest(): void;
}

// ---- wall ----

export interface Wall {
  board: Board;
  open(p: Problem): void;
  close(): Promise<void>;
  hide(): void;
}
