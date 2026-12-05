// What stands on a sheet, the problem built from its steps, and how what was written is checked.
import type { Box, Col, FixedBox, InputBox, Problem, ProblemSpec, RuleRow, Vals } from '../types.ts';

export function fixed(v: number | string, col?: Col | null, cls?: string): FixedBox;
export function fixed(v: number | string | null, col?: Col | null, cls?: string): FixedBox | null;
export function fixed(v: number | string | null, col?: Col | null, cls?: string): FixedBox | null {
  return v == null ? null : { v, col, cls };
}

export const input = (id: string, col?: number, sm?: boolean): InputBox => ({ id, col, sm });

export const line: RuleRow = { line: true };

// A ringed cell is circled while its column is worked on; col '*' belongs to every column.
export const ringed = <B extends Box>(box: B): B => ({ ...box, ring: true });

// A raised cell is written small above the line, at the shoulder of the cell after it,
// and takes no room in the line.
export const raised = <B extends Box>(box: B): B => ({ ...box, sm: true, sup: true });

// `Extra` is what a method keeps on its problems for its own levels to choose by: the number of carries, say.
export function problem<Extra extends object = object>(spec: ProblemSpec & NoInfer<Extra>): Problem & Extra {
  const { steps, order, result, ...rest } = spec;

  const exp: Record<string, string> = {};
  for (const step of steps) for (const cell of step.cells) exp[cell.id] = String(cell.v);

  return {
    ...rest,
    steps,
    exp,
    order: order ?? Object.keys(exp),
    result: result ?? `${rest.text} = ${rest.ans}`,
  } as Problem & Extra;
}

export const wrongIds = (p: Problem, vals: Vals): string[] => p.order.filter(id => vals[id] !== p.exp[id]);

// True when the player typed exactly this wrong answer, which is how a known misconception is recognised.
export const typed = (p: Problem, vals: Vals, want: Readonly<Record<string, number>>): boolean =>
  p.order.every(id => vals[id] === String(want[id])) && p.order.some(id => String(want[id]) !== p.exp[id]);

export const typedNumber = (p: Problem, vals: Vals): string => p.order.map(id => vals[id] ?? '').join('');

// A problem may continue in another one that uses its answer.
export function* chain(first: Problem): Generator<Problem> {
  for (let p: Problem | null | undefined = first; p; p = p.then?.()) yield p;
}
