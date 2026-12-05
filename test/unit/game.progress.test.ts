import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { DAY, createProgress, memoryStorage } from '../../src/game/progress.ts';

describe('spaced review', () => {
  test('right answers push a skill out to 1, 3, 7 and 21 days; a miss brings it back the next day', () => {
    let t = 0;
    const store = memoryStorage();
    const pr = createProgress(store, () => t);
    assert.deepEqual(pr.due(), [], 'nothing is due before anything is learned');

    for (const gap of [1, 3, 7, 21, 21]) {
      pr.record('add', true);

      t += gap * DAY - 1;
      assert.deepEqual(pr.due(), [], `due before ${gap} days`);

      t += 1;
      assert.deepEqual(pr.due(), ['add'], `not due after ${gap} days`);
    }

    pr.record('add', false);
    t += DAY;
    assert.deepEqual(pr.due(), ['add'], 'a miss is not back the next day');

    pr.addGold(5);
    pr.finish('add');
    const again = createProgress(store, () => t);
    assert.ok(
      again.gold == 5 && again.isDone('add') && again.due().length == 1,
      'progress is lost between visits',
    );
  });

  test('the game runs without storage', () => {
    assert.doesNotThrow(() => createProgress(null).record('add', true), 'the game must run without storage');
  });
});

// "It should start where you left off, and for new users it should go to main menu": nothing saved told a new player from
// one who had played, or which room a player was in when the game was closed.
describe('a new player, and the room a player was in', () => {
  test('a player is new until a room is entered, and the room is remembered', () => {
    const store = memoryStorage();
    const pr = createProgress(store);
    assert.ok(pr.isNew, 'a player with nothing saved is not taken for new');

    pr.here = 'clock';
    assert.ok(!pr.isNew, 'a player inside a room is taken for new');
    assert.equal(
      createProgress(store).here,
      'clock',
      'the room a player was in is forgotten when the game is closed',
    );
  });

  test('a player who chose a floor is not new', () => {
    const chose = createProgress(memoryStorage());
    chose.floor = 'v3';
    assert.ok(!chose.isNew, 'a player who chose a floor is taken for new');
  });

  test('saved before floors could be chosen: chambers done, no floor', () => {
    const old = memoryStorage();
    // no gold in this copy: with gold, the finished chamber never decided the answer and the check passed without it
    old.setItem('thot.v1', JSON.stringify({ done: { add: true } }));
    assert.ok(!createProgress(old).isNew, 'a player with finished chambers is taken for new');
  });
});

describe('stars', () => {
  const START = 50 * DAY;

  test('one for finishing, two for four of five right at the first try, three for still knowing it on a later day', () => {
    let t = START;
    const pr = createProgress(memoryStorage(), () => t);
    const room = { id: 'clock', skill: 'clock' };
    assert.equal(pr.stars(room), 0);

    pr.finish('clock', 2, 4);
    assert.equal(pr.stars(room), 1, 'half right at the first try is one star');

    pr.finish('clock', 4, 5);
    assert.equal(pr.stars(room), 2, 'four of five right at the first try is two stars');

    pr.finish('clock', 1, 4);
    assert.equal(pr.stars(room), 2, 'a worse run took a star away');

    // Four clean doors in one sitting once counted as four reviews: the skill was "known" for three weeks after ten
    // minutes, the memory room never asked for it, and the third star came the same day.
    for (let i = 0; i < 4; i++) pr.record('clock', true);
    assert.equal(pr.stars(room), 2, 'the third star was given on the day the chamber was first played');

    t += DAY;
    assert.deepEqual(pr.due(), ['clock'], 'a skill practised in one sitting is not asked for the next day');

    pr.record('clock', true);
    assert.equal(pr.stars(room), 3, 'right in the memory room a day later did not give the third star');

    pr.record('clock', false);
    assert.equal(pr.stars(room), 3, 'a star once won was lost');
  });

  test('the other way to the third star: the room played well again on a later day', () => {
    let t = START;
    const pr = createProgress(memoryStorage(), () => t);
    const room = { id: 'area', skill: 'area' };

    pr.finish('area', 4, 4);
    assert.equal(pr.stars(room), 2);

    t += DAY;
    pr.finish('area', 4, 5);
    assert.equal(pr.stars(room), 3);
  });
});

describe('taking up a room where it was left', () => {
  test('a room left half way is taken up at its obstacle for a day, and its lesson is not played again', () => {
    let t = 50 * DAY;
    const pr = createProgress(memoryStorage(), () => t);

    pr.mark('mean', 2, { clean: 1, total: 2 });
    assert.deepEqual([pr.left('mean')?.door, pr.left('mean')?.clean], [2, 1]);

    t += DAY;
    assert.equal(
      pr.left('mean'),
      null,
      'a room left yesterday is taken up half way, with the lesson forgotten',
    );

    pr.mark('mean', 2, { clean: 1, total: 2 });
    pr.finish('mean', 3, 4);
    assert.equal(pr.left('mean'), null, 'a finished room is still taken up half way');
  });
});
