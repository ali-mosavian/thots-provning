import assert from 'node:assert/strict';
import type { KeyValueStore, RemoteAccount, RemoteDb, RemoteUser } from '../../src/engine/types.ts';
import type { Chamber } from '../../src/game/types.ts';
import { LEVELS } from '../../src/levels/index.ts';
import { wrongIds } from '../../src/math/core.ts';
import type {
  Box,
  Fraction,
  InputBox,
  Layout,
  Part,
  Picture,
  PicturePart,
  Problem,
} from '../../src/math/types.ts';

export const CHAMBERS: readonly Chamber[] = LEVELS.flatMap(l => [...l.chambers, l.trial]);

// ---- answers worked out independently from the problem text ----

const num = (s: string): number => Number(s.replace(/\s/g, ''));

const sum = (text: string): number =>
  text
    .split(' + ')
    .map(num)
    .reduce((a, b) => a + b);

function difference(text: string): number {
  const [a, b] = text.split(' − ').map(num);
  return a - b;
}

function product(text: string): number {
  const [a, b] = text.split(' · ').map(num);
  return a * b;
}

function quotient(text: string): number {
  const [a, b] = text.split(' / ').map(num);
  return Math.floor(a / b);
}

// What each method's answer must be, worked out independently from the problem text.
export const TRUTH: Partial<Record<string, (text: string) => number>> = {
  add: sum,
  add3: sum,
  sub: difference,
  mul: product,
  div: quotient,
  rest: quotient,
  longdiv: quotient,
};

export const plainNum = (text: string): string => text.replace(/(?<=\d)\s(?=\d)/g, '');

// Answers worked out from what the task shows, not from the method's own arithmetic.
export function calc(text: string): number | undefined {
  const [left, op, right] = plainNum(text).split(' ');
  const a = Number(left);
  const b = Number(right);
  const results: Partial<Record<string, number>> = { '+': a + b, '−': a - b, '·': a * b, '/': a / b };

  return results[op];
}

// The left side of an equation, with x given a value. `Function` is untyped: the cast says what the text is.
export function valueAt(lhs: string, x: number): number {
  const source = `return ${lhs.replace('·', '*').replace('−', '-')}`;
  const side = Function('x', source) as (x: number) => number;

  return side(x);
}

// what the player types, box by box
export const typedOf = (p: Problem): string => p.order.map(id => p.exp[id]).join('');

export function matched(text: string, pattern: RegExp): RegExpMatchArray {
  const found = text.match(pattern);
  if (!found) throw new Error(`"${text}" does not match ${pattern}`);
  return found;
}

export const numbersIn = (text: string): number[] => matched(text, /\d+/g).map(Number);

// ---- what stands on a sheet ----

const isFraction = (part: Part): part is Fraction => typeof part == 'object' && 'frac' in part;
const isPicture = (part: Part): part is PicturePart => typeof part == 'object' && 'pic' in part;
const isInput = (part: Part | null): part is InputBox =>
  typeof part == 'object' && part !== null && 'id' in part && !!part.id;

type PictureOf<K extends Picture['kind']> = Extract<Picture, { kind: K }>;

const isKind = <K extends Picture['kind']>(pic: Picture | undefined, kind: K): pic is PictureOf<K> =>
  pic?.kind === kind;

export function partsOf(p: Problem): Part[] {
  if (p.layout.kind != 'inline') throw new Error(`${p.text}: not a sheet of words and boxes`);
  return p.layout.parts;
}

// the first picture on the sheet
export function picOf<K extends Picture['kind']>(p: Problem, kind: K): PictureOf<K> {
  const pic = partsOf(p).find(isPicture)?.pic;
  if (!isKind(pic, kind)) throw new Error(`${p.text}: no ${kind} on the sheet`);
  return pic;
}

// the fraction a sheet begins with
export function fracOf(p: Problem): Fraction['frac'] {
  const first = partsOf(p)[0];
  if (!isFraction(first)) throw new Error(`${p.text}: does not begin with a fraction`);
  return first.frac;
}

export const boxOf = (part: Part): Box | null =>
  typeof part == 'object' && !isFraction(part) && !isPicture(part) ? part : null;

function inputs(layout: Layout): string[] {
  const boxes: (Part | null)[] =
    layout.kind == 'grid'
      ? layout.rows.flatMap(row => ('cells' in row ? row.cells : []))
      : layout.parts.flatMap(part => (isFraction(part) ? part.frac.flat() : [part]));

  return boxes.filter(isInput).map(box => box.id);
}

export function sound(p: Problem, tag: string): void {
  // following the taught steps exactly must give an accepted answer
  const vals: Record<string, string> = {};
  for (const step of p.steps) {
    for (const cell of step.cells) vals[cell.id] = String(cell.v);
  }
  assert.deepEqual(wrongIds(p, vals), [], `${tag}: taught steps are rejected`);

  const first = p.order[0];
  const bad = { ...vals, [first]: String((+vals[first] + 1) % 10) };
  assert.notEqual(wrongIds(p, bad).length, 0, `${tag}: a wrong digit is accepted`);
  assert.notEqual(wrongIds(p, {}).length, 0, `${tag}: an empty tablet is accepted`);

  // every box the steps write in exists on the sheet exactly once, and every answer box is taught
  const onSheet = inputs(p.layout);
  assert.equal(new Set(onSheet).size, onSheet.length, `${tag}: a box appears twice`);
  for (const id of Object.keys(vals)) {
    assert.ok(onSheet.includes(id), `${tag}: step writes in ${id}, which is not on the sheet`);
  }
  for (const id of p.order) assert.ok(id in vals, `${tag}: answer box ${id} is never taught`);

  for (const step of p.steps) {
    const texts = [step.say, ...step.cells.flatMap(cell => [cell.ask, cell.hint])];
    for (const text of texts) assert.ok(!/undefined|NaN|null/.test(text), `${tag}: bad text "${text}"`);
  }
}

// ---- saved state: a browser and an account ----

export const pause = (ms: number): Promise<void> => new Promise(done => setTimeout(done, ms));
export const settle = (): Promise<void> => pause(20);

export interface BrowserBox extends KeyValueStore {
  m: Record<string, string>;
}

export function box(init: Record<string, string> = {}): BrowserBox {
  const m = { ...init };

  return {
    m,
    getItem: key => m[key] ?? null,
    setItem(key, value) {
      m[key] = String(value);
    },
  };
}

export interface AccountDoc {
  json?: string | null;
  t?: number;
}

export interface FakeAccount {
  docs: Record<string, AccountDoc>;
  use: NonNullable<RemoteAccount['use']>;
}

// An account with one player, u1, whose database answers after `wait` ms.
export function account(docs: Record<string, AccountDoc> = {}, wait = 0): FakeAccount {
  const user: RemoteUser = { id: async () => 'u1' };
  const db: RemoteDb = {
    collection: path => ({
      doc: name => ({
        async get() {
          await pause(wait);
          return { data: () => docs[`${path}/${name}`] };
        },
        async set(data) {
          docs[`${path}/${name}`] = data;
        },
      }),
    }),
  };

  function use(name: 'db'): Promise<RemoteDb>;
  function use(name: 'user'): Promise<RemoteUser>;
  async function use(name: 'db' | 'user'): Promise<RemoteDb | RemoteUser> {
    return name == 'user' ? user : db;
  }

  return { docs, use };
}
