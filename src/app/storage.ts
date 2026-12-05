import { createStore } from '../engine/store.ts';
import type { KeyValueStore, Store } from '../engine/types.ts';
import { mergeFacts } from '../game/facts.ts';
import { memoryStorage, mergeProgress } from '../game/progress.ts';

// a browser may refuse to hand its storage over at all
function browserStorage(): KeyValueStore | null {
  try {
    return localStorage;
  } catch {
    return null;
  }
}

// Where the game is saved: in this browser and with the player's account, or, when `fresh`, nowhere past this page.
export function openStorage(fresh: boolean): Store {
  if (fresh) return { ...memoryStorage(), ready: Promise.resolve() };

  return createStore(browserStorage(), { 'thot.v1': mergeProgress, 'thot.facts.v1': mergeFacts });
}
