import { rise } from './moves.ts';
import type { ObstacleRule } from './types.ts';

export const door: ObstacleRule = {
  meet: 'Dörren är förseglad. Räkna själv.',
  opened: 'Dörren öppnas.',
  open: rise(2100),
};
