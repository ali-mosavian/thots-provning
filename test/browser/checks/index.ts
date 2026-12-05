import { legible } from './lesson.ts';
import { reach } from './pits.ts';
import { ringed } from './ring.ts';
import { apart, drawn, fits, roomy, whole } from './tablet.ts';
import type { Check } from './types.ts';

// What a tour looks at after every move, in the order the faults are told.
export const AFTER_EVERY_MOVE: readonly Check[] = [fits, whole, apart, ringed, reach, drawn, legible, roomy];
