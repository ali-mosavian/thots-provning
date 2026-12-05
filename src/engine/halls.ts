// The halls: what a floor is built of, what stands along its wall and what light is its own. The scene lays the passage
// and asks the hall for the rest; a level names its hall with `look`.
import type { Hall } from './types.ts';
import { fields } from './halls/fields.ts';
import { scales } from './halls/scales.ts';
import { scribes } from './halls/scribes.ts';
import { sealed } from './halls/sealed.ts';
import { stores } from './halls/stores.ts';
import { sun } from './halls/sun.ts';

export { rgb } from './brush.ts';

export const HALLS = { sealed, scribes, sun, stores, fields, scales } satisfies Record<string, Hall>;
