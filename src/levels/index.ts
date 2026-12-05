// The pyramid: one floor for each chapter of Matematik Alfa, in the order of the book.
import type { Chamber, Floor, Level } from '../game/types.ts';
import v1 from './vaning1.ts';
import v2 from './vaning2.ts';
import v3 from './vaning3.ts';
import v4 from './vaning4.ts';
import v5 from './vaning5.ts';
import v6 from './vaning6.ts';

// Open from every floor, and never finished: a short round of the multiplication table for every day.
const VAULT: Chamber = {
  id: 'vault',
  title: 'Tabellvalvet',
  done: 'Valvet vilar',
  explain: 'Fem minuter om dagen räcker. Stenarna som väntar i morgon är de du lär dig mest av.',
  script: [['vault']],
};

const FLOORS: readonly Floor[] = [v1, v2, v3, v4, v5, v6];

export const LEVELS: readonly Level[] = FLOORS.map(floor => ({ ...floor, side: [VAULT] }));

// every room of a floor that can be entered
export const rooms = (level: Level): Chamber[] => [...level.side, ...level.chambers, level.trial];
