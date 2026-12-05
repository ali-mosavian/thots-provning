// State kept between visits under one key of the store, and how two saved copies of a record become one.
import type { KeyValueStore } from '../engine/types.ts';

export interface Saved<T> {
  state: T;
  save(): void;
}

// What was saved is laid over `state`. Without a store, or with one that fails, the state lasts for this visit.
export function createSaved<T extends object>(
  storage: KeyValueStore | null,
  key: string,
  state: T,
): Saved<T> {
  try {
    const saved = storage?.getItem(key);
    if (saved) Object.assign(state, JSON.parse(saved));
  } catch {
    /* nothing that can be read */
  }

  function save(): void {
    try {
      storage?.setItem(key, JSON.stringify(state));
    } catch {
      /* same */
    }
  }

  return { state, save };
}

// Every entry of either copy; `pick` settles an entry that both have.
export function mergeByKey<T>(
  a: Record<string, T> = {},
  b: Record<string, T> = {},
  pick: (a: T, b: T) => T,
): Record<string, T> {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  const merged = (key: string): T =>
    a[key] != null && b[key] != null ? pick(a[key], b[key]) : (a[key] ?? b[key]);

  return Object.fromEntries([...keys].map(key => [key, merged(key)]));
}
