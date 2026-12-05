// Shared vocabulary for every method. A method builds a problem: what the tablet shows (layout),
// the taught steps in order (steps), and the cells the player must fill (order).
export const PLACE = ['ental', 'tiotal', 'hundratal', 'tusental'];
export const cap = s => s[0].toUpperCase() + s.slice(1);
export const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const digs = n => String(n).split('').map(Number);
export const pad = (n, C) => { const d = digs(n); return Array(C - d.length).fill(null).concat(d); };
export function pick(make, ok = () => true) { for (;;) { const p = make(); if (p && ok(p)) return p; } }

export const fixed = (v, col, cls) => v == null ? null : { v, col, cls };
export const input = (id, col, sm) => ({ id, col, sm });
export const line = { line: true };
// A ringed cell is circled while its column is worked on; col '*' belongs to every column.
export const ringed = c => ({ ...c, ring: true });
// A raised cell is written small above the line, at the shoulder of the cell after it, and takes no room in the line.
export const raised = c => ({ ...c, sm: true, sup: true });

export function problem({ steps, order, result, ...rest }) {
  const exp = {};
  for (const s of steps) for (const c of s.cells) exp[c.id] = String(c.v);
  return { ...rest, steps, exp, order: order ?? Object.keys(exp), result: result ?? `${rest.text} = ${rest.ans}` };
}
export const wrongIds = (p, vals) => p.order.filter(id => vals[id] !== p.exp[id]);
// True when the player typed exactly this wrong answer, which is how a known misconception is recognised.
export const typed = (p, vals, want) =>
  p.order.every(id => vals[id] === String(want[id])) && p.order.some(id => String(want[id]) !== p.exp[id]);
export const typedNumber = (p, vals) => p.order.map(id => vals[id] ?? '').join('');
// A problem may continue in another one that uses its answer.
export function* chain(p) { for (; p; p = p.then?.()) yield p; }

// Thousands stand apart, with a space that never breaks the number: 12 000.
export const sp = n => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');
// What was written in a field of a `quiz`, as it stands.
export const written = (vals, id) => { let s = ''; for (let k = 0; vals[`${id}.${k}`] != null; k++) s += vals[`${id}.${k}`]; return s; };

// A question answered by writing numbers, one digit to a box. The question stands as `story`; `lines` are short rows above the fields.
// A field is one number: `before` and `after` are the words around its boxes, `say` what Thot says when he shows it, `ask` what he
// asks when you work it together, `hint` what he gives away. `wide` pads it with zeros, `same` keeps it on the row of the field before.
// `wrong` maps an answer that comes from a known mistake to what Thot says about it. Fields that are not there are skipped,
// so a method can leave its in-between steps out once they are known.
// `own` in the layout says that Thot shows such a task on the player's own tablet: his wall has no room for it.
export function quiz({ text, story, lines = [], fields, ...rest }) {
  const parts = [...lines], steps = [];
  const F = fields.filter(Boolean).map((f, i) => ({ ...f, id: f.id ?? 'f' + i, s: String(f.v).padStart(f.wide ?? 1, '0') }));
  F.forEach((f, i) => {
    const ids = [...f.s].map((_, k) => `${f.id}.${k}`);
    if (parts.length && !f.same) parts.push('\n');
    parts.push(...[f.before].filter(Boolean), ...ids.map(id => input(id, i)), ...[f.after].filter(Boolean));
    steps.push({ col: i, say: f.say, pic: f.pic, cells: ids.map((id, k) => ({ id, v: +f.s[k], col: i, ask: k ? 'Skriv nästa siffra.' : f.ask ?? f.say, hint: f.hint ?? f.say })) });
  });
  const p = problem({ text, steps, layout: { kind: 'inline', own: true, story, parts }, ...rest, result: rest.result ?? `${text} = ${sp(rest.ans)}` });
  p.diagnose = vals => {
    for (const f of F) {
      const got = written(vals, f.id), hit = Object.entries(f.wrong ?? {}).find(([k]) => +k == +got && +k != f.v);
      if (hit && got.length == f.s.length) return hit[1];
    }
    return null;
  };
  return p;
}
export const any = list => list[rnd(0, list.length - 1)];
