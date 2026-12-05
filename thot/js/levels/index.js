// The pyramid: one floor for each chapter of Matematik Alfa, in the order of the book.
import v1 from './vaning1.js';
import v2 from './vaning2.js';
import v3 from './vaning3.js';
import v4 from './vaning4.js';
import v5 from './vaning5.js';
import v6 from './vaning6.js';

// Open from every floor, and never finished: a short round of the multiplication table for every day.
const VAULT = { id: 'vault', title: 'Tabellvalvet', done: 'Valvet vilar', explain: 'Fem minuter om dagen räcker. Stenarna som väntar i morgon är de du lär dig mest av.', script: [['vault']] };

export const LEVELS = [v1, v2, v3, v4, v5, v6].map(l => ({ ...l, side: [VAULT] }));
// every room of a floor that can be entered
export const rooms = level => [...level.side, ...level.chambers, level.trial];
