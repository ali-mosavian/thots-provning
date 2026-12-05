// What the player knows of the multiplication table, one fact at a time, and which fact to ask next.
// A fact is a pair of factors whatever their order: '6x7' is also 7 · 6.
// box −1 unseen · 0 being learned · 1 right but slow · 2 and up known by heart, reviewed after a longer gap each time.
import { DAY } from './progress.js';
import { keyOf } from '../math/table.js';

export const FAST = 3000;       // ms: an answer this quick is remembered, not worked out
export const BUDGET = 240e3;    // ms of a round in which facts not yet in hand may still be brought in
export const NEW = 3;           // facts being learned at once; more than a few and none of them stick
const GAPS = [0, 1, 3, 7, 21];  // days until a fact in each box is due again
const KEY = 'thot.facts.v1';

// Every fact, in the order the unseen ones are met. A fact is as easy as its easier factor, so 2 · 8 comes with the twos.
const TABLES = [1, 10, 2, 5, 3, 4, 9, 6, 7, 8], rank = k => k.split('x').map(n => TABLES.indexOf(+n)).sort((a, b) => a - b);
export const FACTS = TABLES.flatMap((a, i) => TABLES.slice(i).map(b => keyOf(a, b)))
  .sort((p, q) => { const [a, b] = rank(p), [c, d] = rank(q); return a - c || b - d; });

// Two saved walls made into one: of each fact, the copy that has come furthest.
export const mergeFacts = (a, b) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])]
  .map(k => [k, !a[k] || b[k] && (b[k].box - a[k].box || b[k].due - a[k].due) > 0 ? b[k] : a[k]]));

export function createFacts(storage, now = Date.now) {
  const s = {};
  try { Object.assign(s, JSON.parse(storage.getItem(KEY))); } catch (e) { /* no storage: the wall lasts for this visit */ }
  const save = () => { try { storage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* same */ } };
  const of = k => s[k] ?? { box: -1, due: 0 };
  const isDue = k => of(k).box >= 0 && of(k).due <= now();

  return {
    of,
    // how a fact's stone looks: unseen, learning, lit or gold, and due when it waits to be asked again
    stone(k) { const b = of(k).box; return (b < 0 ? 'unseen' : b < 1 ? 'learning' : b < 2 ? 'lit' : 'gold') + (b > 0 && isDue(k) ? ' due' : ''); },
    counts: () => ({ total: FACTS.length, gold: FACTS.filter(k => of(k).box > 1).length, due: FACTS.filter(isDue).length, unseen: FACTS.filter(k => of(k).box < 0).length }),

    // One sitting. `next(elapsed)` names the fact to ask, or nothing when the round is over; `answer` takes what came of it.
    // First what is due, then unseen facts until a few have been missed. A missed fact comes back after two others and
    // again after five more; right both times, it is due tomorrow. Known facts fill the gaps between.
    round() {
      const due = FACTS.filter(isDue).sort((a, b) => of(a).due - of(b).due), unseen = FACTS.filter(k => of(k).box < 0);
      const learning = new Map(), asked = [], fill = new Set();
      let n = 0;
      const pick = k => { asked.push(k); return k; };
      return {
        next(elapsed) {
          if (elapsed > 2 * BUDGET) return null;
          const back = [...learning].find(([, l]) => l.at <= n)?.[0];
          if (back) return pick(back);
          if (elapsed < BUDGET && due.length) return pick(due.shift());
          if (elapsed < BUDGET && unseen.length && learning.size < NEW) return pick(unseen.shift());
          if (!learning.size) return null;
          // nothing else to ask: a known fact not asked for the longest time keeps the missed ones apart
          const known = FACTS.filter(k => of(k).box > 0 && !learning.has(k) && !asked.slice(-2).includes(k));
          const filler = known.sort((a, b) => asked.lastIndexOf(a) - asked.lastIndexOf(b))[0];
          if (filler) fill.add(filler);
          return pick(filler ?? learning.keys().next().value);
        },
        // Returns miss · again (right, but asked once more this round) · learned · fast · slow.
        answer(k, ok, ms) {
          const f = s[k] ??= { box: -1, due: 0 }, l = learning.get(k), filler = fill.delete(k);
          n++;
          let verdict;
          if (!ok) { f.box = 0; f.due = 0; learning.set(k, { at: n + 2, right: 0 }); verdict = 'miss'; }
          else if (l) {
            if (++l.right < 2) { l.at = n + 5; verdict = 'again'; }
            else { learning.delete(k); f.box = 1; f.due = now() + DAY; verdict = 'learned'; }
          } else {
            verdict = ms <= FAST ? 'fast' : 'slow';
            // a filler was not due, so being right about it moves nothing
            if (!filler) { f.box = verdict == 'fast' ? Math.min(Math.max(f.box, 1) + 1, GAPS.length - 1) : Math.max(f.box, 1); f.due = now() + GAPS[f.box] * DAY; f.ms = ms; }
          }
          save();
          return verdict;
        },
      };
    },
  };
}
