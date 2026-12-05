// What the player has done, kept between visits. Review is spaced: a skill answered right when its review is due
// comes back after a longer gap each time, and a miss brings it back the next day.
export const DAY = 864e5, GAPS = [1, 3, 7, 21], GOOD = .8;
const KEY = 'thot.v1';

export function createProgress(storage, now = Date.now) {
  const s = { gold: 0, done: {}, skills: {}, runs: {}, at: {}, floor: null, here: null };
  try { Object.assign(s, JSON.parse(storage.getItem(KEY))); } catch (e) { /* no storage: progress lasts for this visit */ }
  const save = () => { try { storage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* same */ } };
  const today = () => Math.floor(now() / DAY);
  return {
    get gold() { return s.gold; },
    addGold(n) { s.gold += n; save(); },
    // the floor last stood on
    get floor() { return s.floor; },
    set floor(id) { s.floor = id; save(); },
    // the room the player is in, from entering it until it is finished or left for the map
    get here() { return s.here; },
    set here(id) { s.here = id; save(); },
    // nothing has been chosen, entered or won yet
    get isNew() { return !(s.floor || s.here || s.gold || Object.keys(s.done).length); },
    isDone: id => !!s.done[id],
    // A room is finished with `clean` of its `total` tasks right at the first try. Its best run is what counts.
    finish(id, clean = 0, total = 0) {
      const r = s.runs[id] ??= { first: today(), best: 0 }, share = total ? clean / total : 0;
      if (share >= GOOD && today() > r.first) r.again = true;
      r.best = Math.max(r.best, share); s.done[id] = true; delete s.at[id];
      save();
    },
    // One star for finishing a room, two for four of five right at the first try, three for still knowing it on a later day:
    // its skill answered right when its review was due, or the room played well again. A star once won is kept.
    stars(room) {
      if (!s.done[room.id]) return 0;
      const r = s.runs[room.id] ?? {}, good = r.best >= GOOD;
      return 1 + good + (good && !!(r.again || s.skills[room.skill]?.kept));
    },
    // Where a room was left, for a day: the obstacle reached and how the run stood.
    mark(id, door, { clean, total }) { s.at[id] = { door, clean, total, t: now() }; save(); },
    left(id) { const a = s.at[id]; return a && now() - a.t < DAY ? a : null; },
    // called once for every task solved alone; ok means right at the first try
    record(skill, ok) {
      const k = s.skills[skill] ??= { box: -1, due: 0, hist: [] }, due = k.due <= now();
      k.hist = [...k.hist, +ok].slice(-10); k.seen = now();
      if (!ok) { k.box = 0; k.due = now() + DAY; }
      // only a review that was due moves the box: four right answers in one sitting are one meeting, not four
      else if (due) { k.box = Math.min(k.box + 1, GAPS.length - 1); k.due = now() + GAPS[k.box] * DAY; k.kept ||= k.box > 0; }
      save();
    },
    rate(skill) { const h = s.skills[skill]?.hist ?? []; return h.length ? h.reduce((a, b) => a + b) / h.length : null; },
    // how a skill stands, for the grown-up's page: right at the first try in the last tries, when it was last met, when it is due
    skill(id) { const k = s.skills[id]; return k ? { right: k.hist.reduce((a, b) => a + b, 0), of: k.hist.length, seen: k.seen, due: k.due } : null; },
    // skills whose review is due, the longest overdue first
    due() { const t = now(); return Object.entries(s.skills).filter(([, k]) => k.due <= t).sort((a, b) => a[1].due - b[1].due).map(([id]) => id); },
  };
}

// Two saved copies of one player, from two devices, made into one: nothing won on either is lost.
export function mergeProgress(a, b) {
  const both = (x = {}, y = {}, pick) => Object.fromEntries([...new Set([...Object.keys(x), ...Object.keys(y)])].map(k => [k, k in x && k in y ? pick(x[k], y[k]) : x[k] ?? y[k]]));
  const later = (x, y) => ((y.seen ?? 0) - (x.seen ?? 0) || y.box - x.box) > 0 ? y : x;
  return { ...b, ...a, gold: Math.max(a.gold ?? 0, b.gold ?? 0), floor: a.floor ?? b.floor ?? null, done: { ...b.done, ...a.done },
    skills: both(a.skills, b.skills, (x, y) => ({ ...later(x, y), kept: x.kept || y.kept || undefined })),
    runs: both(a.runs, b.runs, (x, y) => ({ first: Math.min(x.first, y.first), best: Math.max(x.best, y.best), again: x.again || y.again || undefined })),
    at: both(a.at, b.at, (x, y) => y.t > x.t ? y : x) };
}

export const memoryStorage = () => { const m = {}; return { getItem: k => m[k] ?? null, setItem: (k, v) => { m[k] = v; } }; };
