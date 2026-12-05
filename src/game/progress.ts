// What the player has done, kept between visits. Review is spaced: a skill answered right when its review is due
// comes back after a longer gap each time, and a miss brings it back the next day.
import type { KeyValueStore } from '../engine/types.ts';
import { createSaved, mergeByKey } from './saved.ts';
import type { Checkpoint, Progress, SavedProgress, SavedRun, SavedSkill, Stars } from './types.ts';

export const DAY = 864e5;
// days until a skill is asked for again, by its box
export const GAPS = [1, 3, 7, 21];
// the share of a room's tasks right at the first try that makes a good run
export const GOOD = 0.8;

const KEY = 'thot.v1';
const NEVER_MET = -1;
const TRIES_KEPT = 10;
const CHECKPOINT_LASTS = DAY;

const sum = (numbers: number[]): number => numbers.reduce((a, b) => a + b, 0);
const shareOf = (clean: number, total: number): number => (total ? clean / total : 0);

// One task solved alone at time `t`.
function meet(skill: SavedSkill, ok: boolean, t: number): void {
  const wasDue = skill.due <= t;
  skill.hist = [...skill.hist, Number(ok)].slice(-TRIES_KEPT);
  skill.seen = t;

  if (!ok) {
    skill.box = 0;
    skill.due = t + DAY;
    return;
  }
  // only a review that was due moves the box: four right answers in one sitting are one meeting, not four
  if (!wasDue) return;

  skill.box = Math.min(skill.box + 1, GAPS.length - 1);
  skill.due = t + GAPS[skill.box] * DAY;
  skill.kept ||= skill.box > 0;
}

// One star for finishing a room, two for four of five right at the first try, three for still knowing it on a
// later day: its skill answered right when its review was due, or the room played well again. A star once won
// is kept.
function starsOf(run: SavedRun | undefined, skill: SavedSkill | undefined): Stars {
  const good = run !== undefined && run.best >= GOOD;
  if (!good) return 1;

  const knownLater = run.again || skill?.kept;
  return knownLater ? 3 : 2;
}

export function createProgress(storage: KeyValueStore | null, now: () => number = Date.now): Progress {
  const { state: s, save } = createSaved<SavedProgress>(storage, KEY, {
    gold: 0,
    done: {},
    skills: {},
    runs: {},
    at: {},
    floor: null,
    here: null,
  });
  const today = (): number => Math.floor(now() / DAY);
  const skillOf = (id: string | undefined): SavedSkill | undefined =>
    id === undefined ? undefined : s.skills[id];

  return {
    get gold() {
      return s.gold;
    },
    addGold(n) {
      s.gold += n;
      save();
    },

    get floor() {
      return s.floor;
    },
    set floor(id) {
      s.floor = id;
      save();
    },

    get here() {
      return s.here;
    },
    set here(id) {
      s.here = id;
      save();
    },

    get isNew() {
      return !(s.floor || s.here || s.gold || Object.keys(s.done).length);
    },
    isDone: id => !!s.done[id],

    finish(id, clean = 0, total = 0) {
      const run = (s.runs[id] ??= { first: today(), best: 0 });
      const share = shareOf(clean, total);

      if (share >= GOOD && today() > run.first) run.again = true;
      run.best = Math.max(run.best, share);
      s.done[id] = true;
      delete s.at[id];
      save();
    },

    stars(room) {
      if (room.id === undefined || !s.done[room.id]) return 0;
      return starsOf(s.runs[room.id], skillOf(room.skill));
    },

    mark(id, door, { clean, total }) {
      s.at[id] = { door, clean, total, t: now() };
      save();
    },
    left(id) {
      const at: Checkpoint | undefined = s.at[id];
      return at && now() - at.t < CHECKPOINT_LASTS ? at : null;
    },

    record(skill, ok) {
      const saved = (s.skills[skill] ??= { box: NEVER_MET, due: 0, hist: [] });
      meet(saved, ok, now());
      save();
    },

    rate(skill) {
      const tries = skillOf(skill)?.hist ?? [];
      return tries.length ? sum(tries) / tries.length : null;
    },
    skill(id) {
      const k = skillOf(id);
      return k ? { right: sum(k.hist), of: k.hist.length, seen: k.seen, due: k.due } : null;
    },

    due() {
      const t = now();
      return Object.entries(s.skills)
        .filter(([, k]) => k.due <= t)
        .sort(([, a], [, b]) => a.due - b.due)
        .map(([id]) => id);
    },
  };
}

// the copy met last, and of two met at the same time the one further on
function laterSkill(a: SavedSkill, b: SavedSkill): SavedSkill {
  const ahead = (b.seen ?? 0) - (a.seen ?? 0) || b.box - a.box;
  return ahead > 0 ? b : a;
}

const mergeSkill = (a: SavedSkill, b: SavedSkill): SavedSkill => ({
  ...laterSkill(a, b),
  kept: a.kept || b.kept || undefined,
});

const mergeRun = (a: SavedRun, b: SavedRun): SavedRun => ({
  first: Math.min(a.first, b.first),
  best: Math.max(a.best, b.best),
  again: a.again || b.again || undefined,
});

const laterCheckpoint = (a: Checkpoint, b: Checkpoint): Checkpoint => (b.t > a.t ? b : a);

// Two saved copies of one player, from two devices, made into one: nothing won on either is lost.
// A copy saved by an older version of the game may lack fields.
export function mergeProgress(a: Partial<SavedProgress>, b: Partial<SavedProgress>): Partial<SavedProgress> {
  return {
    ...b,
    ...a,
    gold: Math.max(a.gold ?? 0, b.gold ?? 0),
    floor: a.floor ?? b.floor ?? null,
    done: { ...b.done, ...a.done },
    skills: mergeByKey(a.skills, b.skills, mergeSkill),
    runs: mergeByKey(a.runs, b.runs, mergeRun),
    at: mergeByKey(a.at, b.at, laterCheckpoint),
  };
}

export function memoryStorage(): KeyValueStore {
  const kept: Record<string, string> = {};

  return {
    getItem: key => kept[key] ?? null,
    setItem(key, value) {
      kept[key] = value;
    },
  };
}
