// What the game layer shares: a floor and its rooms as data, the steps of a chamber script, and what is saved.
import type { HallName, ObstacleKind } from '../engine/types.ts';

// ---- chamber scripts ----

// The task behind one obstacle: a method of the registry (math/index.ts) and its level of difficulty,
// 0 where none is given.
export type Task = readonly [skill: string, level?: number];

export type DemoArg = number | string | boolean | readonly number[] | readonly string[];

// The problem Thot works on his wall: a method and the numbers its `make` takes.
export type Demo = readonly [method: string, ...numbers: DemoArg[]];

// What a step leaves behind for the steps after it, for one run of a room: pretest sets `knows`, show sets `taught`.
export interface Flags {
  knows?: boolean;
  taught?: boolean;
}

export interface DoorsArgs {
  // one sealed obstacle for each
  tasks: readonly Task[];
  // What stands in front of each task: a door where it names none. Lifts named one after another ride the same shaft,
  // one landing down for each.
  way?: readonly ObstacleKind[];
  // how many obstacles were won on an earlier visit; set when a room is taken up half way
  from?: number;
}

type NoArgs = Record<never, never>;

// Every command a script can name, and the arguments it takes. A new command is one line here and its own module,
// which registers it with the director.
export interface CommandArgs {
  memory: NoArgs;
  pretest: { skill: string; level?: number; count?: number };
  show: { problem: Demo; intro: string };
  guide: { skill: string; level?: number };
  doors: DoorsArgs;
  gate: NoArgs;
  climb: { steps?: number };
  ascend: NoArgs;
  vault: NoArgs;
}

export type CommandName = keyof CommandArgs;

// Any step may name a flag in `unless`, and is skipped when that flag is set.
export type StepArgs<K extends CommandName> = CommandArgs[K] & { unless?: keyof Flags };

// One step of a script: [command, arguments]. A command that needs no arguments may stand alone.
export type ScriptStep = {
  [K in CommandName]: NoArgs extends CommandArgs[K]
    ? readonly [name: K, args?: StepArgs<K>]
    : readonly [name: K, args: StepArgs<K>];
}[CommandName];

export type Script = readonly ScriptStep[];

// What runs a step: it is given the game context, which the director does not know, and its own command's arguments.
export type CommandHandler<C, K extends CommandName> = (ctx: C, args: StepArgs<K>) => unknown;

// ---- floors and rooms ----

// A room: a chamber that teaches one skill, a trial, or a side room.
export interface Chamber {
  id: string;
  title: string;
  // the method it teaches; a trial and a side room teach none
  skill?: string;
  // what the end card asks the player to tell a grown-up
  explain: string;
  script: Script;
  // dead wall torches that catch as its obstacles are won, and no music
  dark?: boolean;
  // each task's numbers stand at its obstacle in Egyptian signs, and the column being worked is counted in them
  numerals?: boolean;
  // heads the end card
  done?: string;
}

export interface Level {
  id: string;
  name: string;
  title: string;
  // what the floor is called, and which hall of the engine it looks like
  hall: string;
  look: HallName;
  // what is said of the floor to draw the player up to it
  lure: string;
  // what the trial is played for
  prize: string;
  chambers: readonly Chamber[];
  trial: Chamber;
  // rooms open from the floor whatever has been finished
  side: readonly Chamber[];
}

// A floor as its own file writes it: levels/index.ts adds the side rooms.
export type Floor = Omit<Level, 'side'>;

// ---- progress ----

export type Stars = 0 | 1 | 2 | 3;

// box: −1 never met, then the place in the row of review gaps. hist: the last tries, 1 for right at the first try.
// kept: answered right at a review that was due on a later day.
export interface SavedSkill {
  box: number;
  due: number;
  hist: number[];
  seen?: number;
  kept?: boolean;
}

// first: the day the room was first finished. best: the largest share of tasks right at the first try.
// again: played well on a later day.
export interface SavedRun {
  first: number;
  best: number;
  again?: boolean;
}

// Where a room was left: the obstacles won, how the run stood, and when.
export interface Checkpoint {
  door: number;
  clean: number;
  total: number;
  t: number;
}

export interface SavedProgress {
  gold: number;
  done: Record<string, true>;
  skills: Record<string, SavedSkill>;
  runs: Record<string, SavedRun>;
  at: Record<string, Checkpoint>;
  floor: string | null;
  here: string | null;
}

// How a skill stands: right at the first try in the last tries, when it was last met, when it is due.
export interface SkillStanding {
  right: number;
  of: number;
  seen?: number;
  due: number;
}

export interface Progress {
  readonly gold: number;
  addGold(n: number): void;
  // the floor last stood on
  floor: string | null;
  // the room the player is in, from entering it until it is finished or left for the map
  here: string | null;
  // nothing has been chosen, entered or won yet
  readonly isNew: boolean;
  isDone(id: string): boolean;
  // A room is finished with `clean` of its `total` tasks right at the first try. Its best run is what counts.
  finish(id: string, clean?: number, total?: number): void;
  // a scene watched on its own has no id, and no stars
  stars(room: { id?: string; skill?: string }): Stars;
  // Where a room was left, for a day: the obstacle reached and how the run stood.
  mark(id: string, door: number, run: Pick<Checkpoint, 'clean' | 'total'>): void;
  left(id: string): Checkpoint | null;
  // called once for every task solved alone; ok means right at the first try
  record(skill: string, ok: boolean): void;
  // the share of the last tries that were right at the first try
  rate(skill: string): number | null;
  // how a skill stands, for the grown-up's page
  skill(id: string): SkillStanding | null;
  // skills whose review is due, the longest overdue first
  due(): string[];
}

// ---- the multiplication table ----

// box: −1 unseen · 0 being learned · 1 right but slow · 2 and up known by heart.
// ms: how long the last answer took.
export interface SavedFact {
  box: number;
  due: number;
  ms?: number;
}

// The wall of the table: what is known of each fact, by its key ('6x7').
export type SavedFacts = Record<string, SavedFact>;

// How a fact's stone looks, and `due` when it waits to be asked again.
export type StoneLook = 'unseen' | 'learning' | 'lit' | 'gold' | 'lit due' | 'gold due';

export interface FactCounts {
  total: number;
  gold: number;
  due: number;
  unseen: number;
}

// What came of an answer: again is right, but asked once more this round.
export type RoundVerdict = 'miss' | 'again' | 'learned' | 'fast' | 'slow';

// One sitting.
export interface Round {
  // the fact to ask after `elapsed` ms, or null when the round is over
  next(elapsed: number): string | null;
  answer(key: string, ok: boolean, ms: number): RoundVerdict;
}

export interface Facts {
  of(key: string): SavedFact;
  stone(key: string): StoneLook;
  counts(): FactCounts;
  round(): Round;
}
