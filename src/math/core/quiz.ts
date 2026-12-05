import type { Cell, Field, Part, Problem, QuizSpec, Step, Vals } from '../types.ts';
import { sp } from './numbers.ts';
import { input, problem } from './problem.ts';

const NEXT_DIGIT = 'Skriv nästa siffra.';

// A field that is there, with its id and the digits of its number.
interface Placed extends Field {
  id: string;
  digits: string;
}

// What was written in a field of a `quiz`, as it stands.
export function written(vals: Vals, id: string): string {
  let s = '';
  for (let k = 0; vals[`${id}.${k}`] != null; k++) s += vals[`${id}.${k}`];
  return s;
}

const boxIds = (field: Placed): string[] => [...field.digits].map((_, k) => `${field.id}.${k}`);

const cellsOf = (field: Placed, col: number): Cell[] =>
  boxIds(field).map((id, k) => ({
    id,
    v: +field.digits[k],
    col,
    ask: k ? NEXT_DIGIT : (field.ask ?? field.say),
    hint: field.hint ?? field.say,
  }));

// What Thot says about a field written in full with an answer that comes from a known mistake.
function mistake(field: Placed, vals: Vals): string | undefined {
  const got = written(vals, field.id);
  if (got.length != field.digits.length) return undefined;

  const hit = Object.entries(field.wrong ?? {}).find(([answer]) => +answer == +got && +answer != field.v);
  return hit?.[1];
}

// A question answered by writing numbers, one digit to a box. The question stands as `story`; `lines` are
// short rows above the fields. A field is one number (see `Field`). Fields that are not there are skipped,
// so a method can leave its in-between steps out once they are known.
// `own` in the layout says that Thot shows such a task on the player's own tablet: his wall has no room.
export function quiz({ text, story, lines = [], fields, ...rest }: QuizSpec): Problem {
  const placed: Placed[] = fields
    .filter((f): f is Field => !!f)
    .map((f, i) => ({ ...f, id: f.id ?? 'f' + i, digits: String(f.v).padStart(f.wide ?? 1, '0') }));

  const parts: Part[] = [...lines];
  const steps: Step[] = [];

  placed.forEach((field, col) => {
    if (parts.length && !field.same) parts.push('\n');
    if (field.before) parts.push(field.before);
    parts.push(...boxIds(field).map(id => input(id, col)));
    if (field.after) parts.push(field.after);

    steps.push({ col, say: field.say, pic: field.pic, cells: cellsOf(field, col) });
  });

  const p = problem({
    text,
    steps,
    layout: { kind: 'inline', own: true, story, parts },
    ...rest,
    result: rest.result ?? `${text} = ${sp(rest.ans)}`,
  });

  p.diagnose = vals => {
    for (const field of placed) {
      const said = mistake(field, vals);
      if (said != null) return said;
    }
    return null;
  };

  return p;
}
