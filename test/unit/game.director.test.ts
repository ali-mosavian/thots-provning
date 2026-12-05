import assert from 'node:assert/strict';
import { test } from 'node:test';
import { command, resumed, runScript, wayOf } from '../../src/game/director.ts';
import type { ScriptStep } from '../../src/game/types.ts';
import { LEVELS } from '../../src/levels/index.ts';

interface Mark {
  n: number;
  unless?: string;
}

interface AnyDirector {
  command(name: string, run: (ctx: unknown, args: Mark) => unknown): void;
  runScript(script: [name: string, args?: Mark][], ctx: { flags: Record<string, boolean> }): Promise<void>;
}

// The types name only the game's own commands and flags. The test registers a command and sets a flag of its own,
// and names a command that does not exist, so it takes the director as a script does: names and data.
const director = { command, runScript } as unknown as AnyDirector;

test('the director: scripts are data, unknown commands fail loudly, `unless` skips', async () => {
  const seen: number[] = [];
  director.command('test-mark', (_ctx, a) => seen.push(a.n));

  await director.runScript(
    [
      ['test-mark', { n: 1 }],
      ['test-mark', { n: 2, unless: 'skip' }],
      ['test-mark', { n: 3 }],
    ],
    { flags: { skip: true } },
  );
  assert.deepEqual(seen, [1, 3]);

  await assert.rejects(director.runScript([['nope']], { flags: {} }), /Okänt kommando/);
});

test('a room taken up half way: its lesson is not played again, and only the obstacles not yet won stand in it', () => {
  const c = LEVELS[2].chambers[5];
  const rest = resumed(c.script, 3);
  assert.deepEqual(
    rest.map(step => step[0]),
    ['doors', 'gate', 'climb'],
  );

  const doors = doorsOf(rest[0]);
  assert.deepEqual([doors.tasks.length, wayOf(rest).length, doors.from], [1, 1, 3]);
  assert.equal(wayOf(c.script).length, 4, 'taking up a room changed the room itself');
});

function doorsOf(step: ScriptStep) {
  if (step[0] != 'doors') throw new Error(`${step[0]} is not the doors`);
  return step[1];
}
