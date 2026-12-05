// Where saved state lives: in this browser, and, when the page is given a database, with the player's account, so that it
// survives a cleared browser and follows the player to another device. The two copies are never chosen between: they are
// merged, by the function given for each key, so that nothing won on either device is lost whichever saved last.
// `ready` settles once the account's copy is in, or cannot be had, or after `wait` ms; the game reads its state after that.
export function createStore(local, merges, cloud = globalThis.claude, wait = 8000) {
  const keys = Object.keys(merges), mem = {}, base = {}, busy = {}, dirty = {}, name = k => k.replace(/\W/g, '-');
  const read = k => { try { return local?.getItem(k) ?? null; } catch (e) { return null; } };
  const write = (k, v) => { try { local?.setItem(k, v); } catch (e) { /* this browser keeps nothing */ } };
  const join = (k, a, b) => { if (a == null || b == null) return a ?? b ?? null; try { return JSON.stringify(merges[k](JSON.parse(a), JSON.parse(b))); } catch (e) { return a; } };
  for (const k of keys) mem[k] = read(k);
  let docs = null, late = false;
  // one write at a time for each document; what changed meanwhile goes in the next
  async function push(k) {
    if (!docs) return;
    if (busy[k]) return void (dirty[k] = true);
    busy[k] = true;
    try { await docs.doc(name(k)).set({ json: mem[k], t: Date.now() }); } catch (e) { /* kept in the browser; tried again at the next save */ }
    busy[k] = false;
    if (dirty[k]) { dirty[k] = false; push(k); }
  }
  const fetched = (async () => {
    if (!cloud?.use) return;
    const [db, user] = await Promise.all([cloud.use('db'), cloud.use('user')]), id = await user?.id();
    if (!db || !id) return;
    const col = db.collection(`data/users/${id}`), far = await Promise.all(keys.map(k => col.doc(name(k)).get().then(d => d.data()?.json ?? null)));
    docs = col;
    keys.forEach((k, i) => {
      // a game that has started without the account's copy cannot take it in now: it is merged into every save instead
      if (late) base[k] = far[i];
      const both = join(k, mem[k], far[i]);
      if (both != mem[k]) { mem[k] = both; write(k, both); }
      if (both != null && both != far[i]) push(k);
    });
  })().catch(() => {});
  return {
    ready: Promise.race([fetched, new Promise(done => setTimeout(done, wait))]).then(() => { late = true; }),
    getItem: k => mem[k] ?? null,
    setItem(k, v) { mem[k] = join(k, v, base[k]); write(k, mem[k]); push(k); },
  };
}
