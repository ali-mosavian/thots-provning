import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { HALLS } from '../../src/engine/halls.ts';
import type { Rgb } from '../../src/engine/types.ts';
import { wayOf } from '../../src/game/director.ts';
import type { Level } from '../../src/game/types.ts';
import { LEVELS, rooms } from '../../src/levels/index.ts';
import { chain } from '../../src/math/core.ts';
import { gen, make } from '../../src/math/index.ts';
import { CHAMBERS, sound } from './helpers.ts';

// Every chamber was once the same row of doors, so the floor felt like one chamber played nine times.
describe('the chambers of a floor differ', () => {
  test('no two chambers of a floor have the same obstacles in the same order', () => {
    for (const l of LEVELS) {
      const ways = l.chambers.map(c => wayOf(c.script).join());
      assert.equal(
        new Set(ways).size,
        ways.length,
        `${l.id}: two chambers have the same obstacles in the same order`,
      );
    }
  });

  test('a chamber built around a machine may use little else; any other needs three kinds', () => {
    for (const c of CHAMBERS) {
      const way = wayOf(c.script);
      assert.ok(
        way.includes('lift') || new Set(way).size >= 3,
        `${c.id}: fewer than three kinds of obstacle`,
      );
    }
  });
});

// "All the levels are the same": the six floors were one corridor with the same obstacles under a wash of colour, so
// nothing drew the player on to the next. A floor has a hall of its own, and an obstacle met on no other floor in most
// of its chambers.
describe('the floors differ', () => {
  const kinds = (l: Level) => new Set(l.chambers.flatMap(c => wayOf(c.script)));
  const far = (a: Rgb, b: Rgb) => Math.hypot(...a.map((v, j) => v - b[j]));

  test('a floor has a hall of its own, and one obstacle of its own in most of its chambers', () => {
    for (const l of LEVELS) {
      const own = [...kinds(l)].filter(k => LEVELS.every(o => o == l || !kinds(o).has(k)));
      assert.ok(HALLS[l.look] && l.lure, `${l.id}: no hall of its own, or nothing said of it`);
      assert.equal(own.length, 1, `${l.id}: ${own.length} obstacles of its own`);

      const with_ = l.chambers.filter(c => wayOf(c.script).includes(own[0])).length;
      assert.ok(
        with_ * 2 >= l.chambers.length,
        `${l.id}: its ${own[0]} is in ${with_} of ${l.chambers.length} chambers`,
      );
    }
  });

  test('no two floors are of the same stone in the same dark', () => {
    const looks = LEVELS.map(l => HALLS[l.look]);

    for (const [i, a] of looks.entries()) {
      for (const b of looks.slice(i + 1)) {
        assert.ok(
          a != b && far(a.stone, b.stone) + far(a.night, b.night) > 20,
          'two floors are of the same stone in the same dark',
        );
      }
    }
  });

  test("the light at the top of the stairs is the next hall's, so the way up shows where it leads", () => {
    assert.ok(far(HALLS.sun.glow, HALLS.scales.glow) > 60, 'the stairs to every floor end in the same light');
  });
});

describe('the level script', () => {
  test('every chamber is complete', () => {
    for (const c of CHAMBERS) {
      assert.ok(wayOf(c.script).length > 0 && c.explain && c.title, `${c.id}: incomplete chamber`);
    }
  });

  test('only uses methods that exist, and every lesson can be built', () => {
    for (const c of CHAMBERS) {
      for (const [, args] of c.script) {
        if (!args) continue;

        if ('skill' in args) gen(args.skill, args.level ?? 0);
        if ('problem' in args) {
          for (const q of chain(make(...args.problem))) sound(q, `${c.id} demo`);
        }
        if ('tasks' in args) {
          for (const [skill, lv] of args.tasks) gen(skill, lv);
        }
      }
    }
  });
});

describe('every floor has unique rooms, and a trial that reaches back to earlier floors', () => {
  test('no two rooms share an id', () => {
    const ids = LEVELS.flatMap(l => rooms(l).map(c => c.id)).filter(id => id != 'vault');
    assert.equal(
      new Set(ids).size,
      ids.length,
      'two rooms share an id, so one would be marked done by the other',
    );
  });

  test('there are six floors, each complete', () => {
    assert.equal(LEVELS.length, 6);

    for (const l of LEVELS) {
      assert.ok(
        l.side.length && l.hall && l.prize && l.chambers.every(c => c.skill),
        `${l.id}: incomplete floor`,
      );
    }
  });
});
