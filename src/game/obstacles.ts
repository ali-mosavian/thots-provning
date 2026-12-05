// How each kind of obstacle is met, opened and crossed. A floor has one kind that is found nowhere else. The scenes
// draw them and `plan` in engine/scene.ts places them; a new kind is a rule in its own module and a name here, one
// in the plan and a builder in each scene. A kind the engine can draw and the game has no rule for does not compile.
import type { ObstacleKind } from '../engine/types.ts';
import { balance } from './obstacles/balance.ts';
import { bars } from './obstacles/bars.ts';
import { bridge } from './obstacles/bridge.ts';
import { door } from './obstacles/door.ts';
import { ferry } from './obstacles/ferry.ts';
import { grain } from './obstacles/grain.ts';
import { lift } from './obstacles/lift.ts';
import { scroll } from './obstacles/scroll.ts';
import { stones } from './obstacles/stones.ts';
import { sun } from './obstacles/sun.ts';
import type { ObstacleRule } from './obstacles/types.ts';

export type { ObstacleRule } from './obstacles/types.ts';

export const OBSTACLES: Record<ObstacleKind, ObstacleRule> = {
  door,
  scroll,
  sun,
  grain,
  ferry,
  balance,
  bars,
  bridge,
  lift,
  stones,
};
