// Saved state: this browser, and the player's account.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createStore } from '../../src/engine/store.ts';
import { mergeProgress } from '../../src/game/progress.ts';
import type { SavedProgress } from '../../src/game/types.ts';
import { account, box, pause, settle } from './helpers.ts';

// saved before the room a player is in was kept
type Copy = Omit<SavedProgress, 'here'>;

const KEY = 'thot.v1';
const DOC = 'data/users/u1/thot-v1';
const M = { [KEY]: mergeProgress };
const J = JSON.stringify;
// what is stored is JSON: the annotation says what the game keeps there
const P = (json: string | null | undefined): Copy => JSON.parse(json ?? 'null');

const played: Copy = {
  gold: 412,
  done: { add: true, sub: true },
  skills: { add: { box: 1, due: 9, hist: [1, 1], seen: 5, kept: true } },
  runs: { add: { first: 3, best: 1 } },
  at: {},
  floor: null,
};
const empty: Copy = { gold: 0, done: {}, skills: {}, runs: {}, at: {}, floor: 'v3' };

test('nothing but the browser: it works as before', async () => {
  const b = box({ [KEY]: J(played) });
  const s = createStore(b, M, undefined);
  await s.ready;
  assert.deepEqual(P(s.getItem(KEY)), played);

  s.setItem(KEY, J(empty));
  assert.equal(b.m[KEY], J(empty));
});

test("a new device: the account's copy is what the game starts from", async () => {
  const far = account({ [DOC]: { json: J(played) } });
  const b = box();
  const s = createStore(b, M, far);
  await s.ready;

  assert.equal(P(s.getItem(KEY)).gold, 412, 'progress saved with the account did not reach another device');
  assert.equal(P(b.m[KEY]).gold, 412);
});

// A device with nothing on it once saved its empty copy to the account, and the device with all the progress took that
// copy for the newer one: 412 gold and every finished chamber were gone. Both ways round, what was won must survive.
const MEETINGS: [where: string, here: Copy, there: Copy][] = [
  ['in the browser', played, empty],
  ['in the account', empty, played],
];

for (const [where, here, there] of MEETINGS) {
  test(`two copies meet, the progress ${where}: what was won survives`, async () => {
    const far = account({ [DOC]: { json: J(there), t: Date.now() + 1e6 } });
    const b = box({ [KEY]: J(here) });
    const s = createStore(b, M, far);
    await s.ready;
    await settle();

    for (const got of [P(s.getItem(KEY)), P(b.m[KEY]), P(far.docs[DOC].json)]) {
      assert.equal(got.gold, 412, 'a copy without progress replaced the one that had it');
      assert.ok(
        got.done.add && got.done.sub && got.skills.add.kept && got.runs.add.best == 1,
        'finished chambers or stars were lost when two copies met',
      );
    }
    assert.equal(P(s.getItem(KEY)).floor, 'v3');
  });
}

test('a save goes to the account', async () => {
  const far = account();
  const s = createStore(box(), M, far);
  await s.ready;

  s.setItem(KEY, J(played));
  await settle();
  assert.equal(P(far.docs[DOC].json).gold, 412, 'a save did not reach the account');
});

test('the account answers only after the game has started on what this browser had: its copy must survive the saves made here', async () => {
  const far = account({ [DOC]: { json: J(played) } }, 40);
  const b = box({ [KEY]: J(empty) });
  const s = createStore(b, M, far, 5);
  await s.ready;
  assert.equal(P(s.getItem(KEY)).gold, 0, 'the game waited longer than it was told to');

  s.setItem(KEY, J({ ...empty, gold: 3 }));
  await pause(80);
  s.setItem(KEY, J({ ...empty, gold: 4 }));
  await settle();

  for (const got of [P(b.m[KEY]), P(far.docs[DOC].json)]) {
    assert.ok(
      got.gold == 412 && got.done.add,
      'progress in the account was overwritten by a game that started before it arrived',
    );
  }
});

test('signed out, or no database: the browser alone, without an error', async () => {
  const s = createStore(box({ [KEY]: J(played) }), M, { use: async () => null });
  await s.ready;
  assert.equal(P(s.getItem(KEY)).gold, 412);

  s.setItem(KEY, J(empty));
});

test('a database that fails: the game goes on without an error', async () => {
  const down = async (): Promise<never> => {
    throw new Error('down');
  };
  const s = createStore(null, M, { use: down });
  await s.ready;

  s.setItem(KEY, J(played));
  assert.equal(P(s.getItem(KEY)).gold, 412);
});

// The wait for the account was never called off: every store left an 8 s timer behind, and the tests sat idle that long.
test('a store that is ready leaves no timer waiting', async () => {
  const timers = () => process.getActiveResourcesInfo().filter(kind => kind == 'Timeout').length;
  const before = timers();

  await createStore(null, {}, undefined, 60_000).ready;

  assert.equal(timers(), before, 'the wait for the account is still running after the store is ready');
});
