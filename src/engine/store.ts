import type { KeyValueStore, Merge, RemoteAccount, RemoteDb, Store } from './types.ts';

type Saved = string | null;
type RemoteDocs = ReturnType<RemoteDb['collection']>;

const DEFAULT_WAIT = 8000;
const docName = (key: string) => key.replace(/\W/g, '-');
const pageAccount = () => (globalThis as { claude?: RemoteAccount }).claude;

// Where saved state lives: in this browser, and, when the page is given a database, with the player's account, so that it
// survives a cleared browser and follows the player to another device. The two copies are never chosen between: they are
// merged, by the function given for each key, so that nothing won on either device is lost whichever saved last.
// `ready` settles once the account's copy is in, or cannot be had, or after `wait` ms; the game reads its state after that.
export function createStore(
  local: KeyValueStore | null | undefined,
  merges: Record<string, Merge>,
  cloud: RemoteAccount | null | undefined = pageAccount(),
  wait = DEFAULT_WAIT,
): Store {
  const keys = Object.keys(merges);
  const mem: Record<string, Saved> = {};
  const base: Record<string, Saved | undefined> = {};
  const busy: Record<string, boolean> = {};
  const dirty: Record<string, boolean> = {};
  let docs: RemoteDocs | null = null;
  let late = false;

  function read(key: string): Saved {
    try {
      return local?.getItem(key) ?? null;
    } catch {
      return null;
    }
  }

  function write(key: string, value: string) {
    try {
      local?.setItem(key, value);
    } catch {
      /* this browser keeps nothing */
    }
  }

  function join(key: string, a: Saved | undefined, b: Saved | undefined): Saved {
    if (a == null || b == null) return a ?? b ?? null;
    try {
      return JSON.stringify(merges[key](JSON.parse(a), JSON.parse(b)));
    } catch {
      return a;
    }
  }

  // one write at a time for each document; what changed meanwhile goes in the next
  async function push(key: string): Promise<void> {
    if (!docs) return;
    if (busy[key]) {
      dirty[key] = true;
      return;
    }

    busy[key] = true;
    try {
      await docs.doc(docName(key)).set({ json: mem[key], t: Date.now() });
    } catch {
      /* kept in the browser; tried again at the next save */
    }
    busy[key] = false;

    if (dirty[key]) {
      dirty[key] = false;
      push(key);
    }
  }

  async function fetchAccount(): Promise<void> {
    if (!cloud?.use) return;
    const [db, user] = await Promise.all([cloud.use('db'), cloud.use('user')]);
    const id = await user?.id();
    if (!db || !id) return;

    const collection = db.collection(`data/users/${id}`);
    const copyOf = (key: string): Promise<Saved> => {
      const doc = collection.doc(docName(key));
      return doc.get().then(d => d.data()?.json ?? null);
    };
    const far = await Promise.all(keys.map(copyOf));
    docs = collection;

    keys.forEach((key, i) => {
      // a game that has started without the account's copy cannot take it in now: it is merged into every save instead
      if (late) base[key] = far[i];

      const both = join(key, mem[key], far[i]);
      if (both === null) return;

      if (both !== mem[key]) {
        mem[key] = both;
        write(key, both);
      }
      if (both !== far[i]) push(key);
    });
  }

  for (const key of keys) mem[key] = read(key);
  const fetched = fetchAccount().catch(() => {});
  let timer: ReturnType<typeof setTimeout> | undefined;
  const waited = new Promise<void>(done => {
    timer = setTimeout(done, wait);
  });

  return {
    ready: Promise.race([fetched, waited]).then(() => {
      clearTimeout(timer);
      late = true;
    }),
    getItem: key => mem[key] ?? null,
    setItem(key, value) {
      const joined = join(key, value, base[key]) ?? value;
      mem[key] = joined;
      write(key, joined);
      push(key);
    },
  };
}
