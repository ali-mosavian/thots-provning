// A problem is data: what the tablet shows, the taught steps, and the boxes the player fills.
import type { GridPicture, Picture, StepCount } from './picture-types.ts';

export type * from './picture-types.ts';

// What stands written in the boxes, by box id.
export type Vals = Readonly<Partial<Record<string, string>>>;

export type PlusMinus = '+' | '−';

// A box belongs to the column `col`; '*' belongs to every column.
export type Col = number | '*';

interface BoxMarks {
  // written small: a carry box
  sm?: boolean;
  // lifted to the shoulder of the box after it, taking no room in the line
  sup?: boolean;
  // circled while its column is worked on
  ring?: boolean;
}

// Something already written on the sheet.
export interface FixedBox extends BoxMarks {
  v: number | string;
  col?: Col | null;
  cls?: string;
}

// A box the player writes one digit in.
export interface InputBox extends BoxMarks {
  id: string;
  col?: number;
}

export type Box = FixedBox | InputBox;

export interface BoxRow {
  cells: (Box | null)[];
  sm?: boolean;
}

export interface RuleRow {
  line: true;
}

// A written column method: rows of `cols` boxes, and ruled lines between them.
export interface GridLayout {
  kind: 'grid';
  cols: number;
  rows: (BoxRow | RuleRow)[];
  // many rows: the sheet is drawn with smaller boxes
  dense?: boolean;
  story?: string;
}

export interface Fraction {
  frac: [over: Part[], under: Part[]];
}

export interface PicturePart {
  pic: Picture;
}

// Words, a box, a fraction or a picture; '\n' starts a new row.
export type Part = string | Box | Fraction | PicturePart;

// Rows of words and boxes. `own` says that Thot shows such a task on the player's own tablet:
// his wall has no room for it.
export interface InlineLayout {
  kind: 'inline';
  parts: Part[];
  own?: boolean;
  story?: string;
}

export type Layout = GridLayout | InlineLayout;

// One box of a step: the digit that belongs there, what Thot asks when it is worked together,
// and what he gives away.
export interface Cell {
  id: string;
  v: number;
  col?: number;
  ask: string;
  hint: string;
}

// One taught step: what Thot says as he shows it, and the boxes it fills.
export interface Step {
  say: string;
  cells: Cell[];
  col?: number;
  pic?: Picture;
  count?: StepCount;
}

export interface Problem {
  text: string;
  ans: number;
  // what is said once it is solved
  result: string;
  layout: Layout;
  steps: Step[];
  // the right digit of every box
  exp: Record<string, string>;
  // the boxes the player must fill, in the order they are filled
  order: string[];
  pic?: Picture | null;
  // said in place of the room's own words when the task is given
  intro?: string;
  // names the mistake when what was written comes from a known one
  diagnose?: (vals: Vals) => string | null;
  // where a wrong box stands, for "look at ... once more"
  near?: (id: string) => string;
  // a problem may continue in another one that uses its answer; null when that one cannot be built
  then?: () => Problem | null;
  thenSay?: string;
  // what the whole chain comes to
  final?: number;
  // the id of the method it came from, set by the registry
  skill?: string;
}

// What `problem` is given: `order` and `result` have their defaults, `exp` is read from the steps.
export type ProblemSpec = Omit<Problem, 'exp' | 'order' | 'result' | 'skill'> & {
  order?: string[];
  result?: string;
};

// One number of a `quiz`, written one digit to a box.
export interface Field {
  v: number;
  // what Thot says when he shows it
  say: string;
  id?: string;
  // the words around its boxes
  before?: string;
  after?: string;
  // what Thot asks when it is worked together, and what he gives away; both default to `say`
  ask?: string;
  hint?: string;
  // padded with zeros to this many boxes
  wide?: number;
  // stays on the row of the field before
  same?: boolean;
  pic?: Picture;
  // an answer that comes from a known mistake, and what Thot says about it
  wrong?: Record<number, string>;
}

// A field that is not there is skipped, so a method can leave its in-between steps out once they are known.
export type MaybeField = Field | false | null | undefined;

export interface QuizSpec {
  text: string;
  ans: number;
  fields: MaybeField[];
  // the question in words
  story?: string;
  // short rows above the fields
  lines?: (string | PicturePart)[];
  result?: string;
  pic?: Picture | null;
}

// One fact of the multiplication table, and how Thot works it out from an easier one.
export interface Fact {
  key: string;
  a: number;
  b: number;
  v: number;
  text: string;
  say: string;
  pic: GridPicture;
}

// A method of the registry: `make` builds the problem of given numbers (null when it cannot),
// `levels` builds a random one for each level of difficulty.
export interface Method {
  id: string;
  // every method takes its own numbers, so the registry cannot name them
  make: (...args: never[]) => Problem | null;
  levels: (() => Problem)[];
}
