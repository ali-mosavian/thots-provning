// The level script against what the game registers: its commands, and its way past every kind of obstacle.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { plan } from '../../src/engine/scene.ts';
import '../../src/game/commands.ts';
import { knows, wayOf } from '../../src/game/director.ts';
import { OBSTACLES } from '../../src/game/obstacles.ts';
import '../../src/game/vault.ts';
import { CHAMBERS } from './helpers.ts';

test('the level script only uses commands that exist', () => {
  for (const c of CHAMBERS) {
    for (const [name] of c.script) assert.ok(knows(name), `${c.id}: unknown command ${name}`);
  }
});

test('there is a way past every obstacle a chamber names', () => {
  for (const c of CHAMBERS) {
    for (const d of plan(wayOf(c.script)).doors) {
      assert.ok(OBSTACLES[d.kind], `${c.id}: no way past a ${d.kind}`);
    }
  }
});

test('there is a way down a lift', () => {
  assert.ok(OBSTACLES.lift, 'no way down a lift');
});
