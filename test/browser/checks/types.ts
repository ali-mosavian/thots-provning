import type { Bot } from '../bot.ts';

// Looks at the game as it stands after a move in the room `id`, and adds what is wrong to `fails`.
export type Check = (bot: Bot, id: string, fails: string[]) => void;

// A fault that shows at every move would bury the others.
export const MOST = 6;

export function once(fails: string[], message: string): void {
  if (fails.length < MOST && !fails.includes(message)) fails.push(message);
}

// Once for a room, whatever the task: `opening` is how the message of that room begins.
export function onceFor(fails: string[], opening: string, message: string): void {
  if (fails.length < MOST && !fails.some(told => told.startsWith(opening))) fails.push(message);
}
