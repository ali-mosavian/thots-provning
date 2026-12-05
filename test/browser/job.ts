import type { Scene } from '../../src/engine/types.ts';
import type { Bot } from './bot.ts';

export type SceneKind = NonNullable<Scene['kind']>;

// Plays a game that has just come up, and returns what went wrong.
export type Play = (bot: Bot) => Promise<string[]>;

// A fresh game in a window of one size, drawn flat or in depth, and what is played in it.
export interface Job {
  name: string;
  width: number;
  height: number;
  kind: SceneKind;
  play: Play;
}
