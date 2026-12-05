import type { Obstacle } from '../../engine/types.ts';
import type { Game } from '../context.ts';

// What an obstacle is opened and crossed with: it moves the scene and is heard, and knows nothing of the task.
export type Stage = Pick<Game, 'scene' | 'clock' | 'audio'>;

export type ObstacleMove = (stage: Stage, d: Obstacle) => Promise<void>;

// How one kind of obstacle is met, opened and crossed.
export interface ObstacleRule {
  // said at the first of its kind in a room
  meet: string;
  // said as its seal breaks
  opened: string;
  // said at one met before, where the usual line does not fit
  again?: string;
  open: ObstacleMove;
  // how the player gets past it, where walking on is not enough
  cross?: ObstacleMove;
}
