// What the written column methods share. Columns count from the left, and a box id ends in its column:
// 'r' boxes hold the answer, 'c' boxes the carries above.
import { PLACE, input } from './core.ts';
import type { BoxRow, Cell } from './types.ts';

export const columns = (width: number): number[] => Array.from({ length: width }, (_, col) => col);

export const answerRow = (cols: number[]): BoxRow => ({
  cells: [null, ...cols.map(col => input('r' + col, col))],
});

// The answer is written from the ones.
export const answerOrder = (cols: number[]): string[] => [...cols].reverse().map(col => 'r' + col);

// A carry box over every column that could receive one, so the boxes do not give the answer away.
// `used` is how many columns the numbers above the line fill.
export function carryRow(cols: number[], used: number): BoxRow {
  const width = cols.length;
  const receives = (col: number) => col >= width - used && col < width - 1;

  return { sm: true, cells: [null, ...cols.map(col => (receives(col) ? input('c' + col, col) : null))] };
}

// The place a box stands in, as it is named when the player is told to look again.
export const placeOf =
  (width: number) =>
  (id: string): string =>
    `${PLACE[width - 1 - Number(id.slice(1))]}en`;

// The last column came to two digits: the first of them is written in front of the answer.
export const frontCell = (total: number, col: number): Cell => {
  const front = Math.floor(total / 10);
  return {
    id: 'r' + (col - 1),
    v: front,
    col: col - 1,
    ask: `${total} har två siffror. Skriv ${front} längst fram.`,
    hint: `Skriv ${front} längst fram.`,
  };
};
