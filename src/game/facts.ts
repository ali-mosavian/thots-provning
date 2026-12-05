// What the player knows of the multiplication table, one fact at a time, and which fact to ask next.
// A fact is a pair of factors whatever their order: '6x7' is also 7 · 6.
// box −1 unseen · 0 being learned · 1 right but slow · 2 and up known by heart, reviewed after a longer gap
// each time.
import type { KeyValueStore } from '../engine/types.ts';
import { keyOf } from '../math/table.ts';
import { DAY } from './progress.ts';
import { createSaved, mergeByKey } from './saved.ts';
import type { Facts, Round, RoundVerdict, SavedFact, SavedFacts } from './types.ts';

// ms: an answer this quick is remembered, not worked out
export const FAST = 3000;
// ms of a round in which facts not yet in hand may still be brought in
export const BUDGET = 240e3;
// facts being learned at once; more than a few and none of them stick
export const NEW = 3;

// days until a fact in each box is due again
const GAPS = [0, 1, 3, 7, 21];
const KEY = 'thot.facts.v1';
const BOX = { unseen: -1, learning: 0, slow: 1 } as const;

// how many other facts are asked before a missed one comes back, and how often it must then be right
const BACK_AFTER_MISS = 2;
const BACK_AFTER_RIGHT = 5;
const RIGHT_TO_LEARN = 2;
// a known fact asked to fill a gap was not among the last two asked
const FILLER_REST = 2;

const isUnseen = (f: SavedFact): boolean => f.box < BOX.learning;
// right at least once: its stone is lit or gold
const isKnown = (f: SavedFact): boolean => f.box > BOX.learning;
const isByHeart = (f: SavedFact): boolean => f.box > BOX.slow;

// Every fact, in the order the unseen ones are met. A fact is as easy as its easier factor, so 2 · 8 comes
// with the twos.
const TABLES = [1, 10, 2, 5, 3, 4, 9, 6, 7, 8];

function rank(key: string): number[] {
  const places = key.split('x').map(n => TABLES.indexOf(+n));
  return places.sort((a, b) => a - b);
}

function easierFirst(p: string, q: string): number {
  const [a, b] = rank(p);
  const [c, d] = rank(q);
  return a - c || b - d;
}

export const FACTS = TABLES.flatMap((a, i) => TABLES.slice(i).map(b => keyOf(a, b))).sort(easierFirst);

// the higher box, and of two in the same box the one due later
const furthest = (a: SavedFact, b: SavedFact): SavedFact => ((b.box - a.box || b.due - a.due) > 0 ? b : a);

// Two saved walls made into one: of each fact, the copy that has come furthest.
export const mergeFacts = (a: SavedFacts, b: SavedFacts): SavedFacts => mergeByKey(a, b, furthest);

// What a round needs of the wall it is played on.
interface Wall {
  of(key: string): SavedFact;
  isDue(key: string): boolean;
  // the saved fact itself, begun when it is first answered
  open(key: string): SavedFact;
  save(): void;
  now(): number;
}

// A fact missed this round: after how many answers it comes back, and how often it has been right since.
interface Lesson {
  backAt: number;
  right: number;
}

// First what is due, then unseen facts until a few have been missed. A missed fact comes back after two others and
// again after five more; right both times, it is due tomorrow. Known facts fill the gaps between.
function createRound({ of, isDue, open, save, now }: Wall): Round {
  const due = FACTS.filter(isDue).sort((a, b) => of(a).due - of(b).due);
  const unseen = FACTS.filter(key => isUnseen(of(key)));
  const learning = new Map<string, Lesson>();
  const asked: string[] = [];
  const fillers = new Set<string>();
  let answered = 0;

  function ask(key: string): string {
    asked.push(key);
    return key;
  }

  // nothing else to ask: a known fact not asked for the longest time keeps the missed ones apart
  function filler(): string | undefined {
    const lately = asked.slice(-FILLER_REST);
    const known = FACTS.filter(key => isKnown(of(key)) && !learning.has(key) && !lately.includes(key));
    const [longest] = known.sort((a, b) => asked.lastIndexOf(a) - asked.lastIndexOf(b));

    if (longest) fillers.add(longest);
    return longest;
  }

  function missed(key: string, f: SavedFact): RoundVerdict {
    f.box = BOX.learning;
    f.due = 0;
    learning.set(key, { backAt: answered + BACK_AFTER_MISS, right: 0 });
    return 'miss';
  }

  function relearned(key: string, f: SavedFact, lesson: Lesson): RoundVerdict {
    lesson.right++;
    if (lesson.right < RIGHT_TO_LEARN) {
      lesson.backAt = answered + BACK_AFTER_RIGHT;
      return 'again';
    }

    learning.delete(key);
    f.box = BOX.slow;
    f.due = now() + DAY;
    return 'learned';
  }

  function recalled(f: SavedFact, ms: number, wasFiller: boolean): RoundVerdict {
    const verdict = ms <= FAST ? 'fast' : 'slow';
    // a filler was not due, so being right about it moves nothing
    if (wasFiller) return verdict;

    const lit = Math.max(f.box, BOX.slow);
    f.box = verdict == 'fast' ? Math.min(lit + 1, GAPS.length - 1) : lit;
    f.due = now() + GAPS[f.box] * DAY;
    f.ms = ms;
    return verdict;
  }

  return {
    next(elapsed) {
      if (elapsed > 2 * BUDGET) return null;

      const back = [...learning].find(([, lesson]) => lesson.backAt <= answered)?.[0];
      if (back) return ask(back);

      const inBudget = elapsed < BUDGET;
      if (inBudget && due.length) return ask(due.shift()!);
      if (inBudget && unseen.length && learning.size < NEW) return ask(unseen.shift()!);
      if (!learning.size) return null;

      const [waiting] = learning.keys();
      return ask(filler() ?? waiting);
    },

    answer(key, ok, ms) {
      const f = open(key);
      const lesson = learning.get(key);
      const wasFiller = fillers.delete(key);
      answered++;

      let verdict: RoundVerdict;
      if (!ok) verdict = missed(key, f);
      else if (lesson) verdict = relearned(key, f, lesson);
      else verdict = recalled(f, ms, wasFiller);

      save();
      return verdict;
    },
  };
}

export function createFacts(storage: KeyValueStore | null, now: () => number = Date.now): Facts {
  const { state: wall, save } = createSaved<SavedFacts>(storage, KEY, {});

  const of = (key: string): SavedFact => wall[key] ?? { box: BOX.unseen, due: 0 };
  const open = (key: string): SavedFact => (wall[key] ??= { box: BOX.unseen, due: 0 });
  const isDue = (key: string): boolean => !isUnseen(of(key)) && of(key).due <= now();

  return {
    of,

    stone(key) {
      const f = of(key);
      if (isUnseen(f)) return 'unseen';
      if (!isKnown(f)) return 'learning';

      const look = isByHeart(f) ? 'gold' : 'lit';
      return isDue(key) ? `${look} due` : look;
    },

    counts: () => ({
      total: FACTS.length,
      gold: FACTS.filter(key => isByHeart(of(key))).length,
      due: FACTS.filter(isDue).length,
      unseen: FACTS.filter(key => isUnseen(of(key))).length,
    }),

    // `next(elapsed)` names the fact to ask, or nothing when the round is over; `answer` takes what came of it.
    round: () => createRound({ of, isDue, open, save, now }),
  };
}
