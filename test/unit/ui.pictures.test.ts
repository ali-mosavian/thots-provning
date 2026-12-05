import assert from 'node:assert/strict';
import { test } from 'node:test';
import { make } from '../../src/math/index.ts';
import type { CountPicture, StepCount } from '../../src/math/types.ts';
import { picture } from '../../src/ui/pictures.ts';

const times = (svg: string, word: string): number => svg.split(word).length - 1;

function counting(count: StepCount | undefined, done?: true): CountPicture {
  if (!count) throw new Error('the step counts nothing');
  return done ? { kind: 'count', ...count, done } : { kind: 'count', ...count };
}

test('the column being worked is counted in signs: 7 + 8 strokes, and once the digit is written ten of them fuse into one heel bone', () => {
  const [ones, tens] = make('add', 47, 38).steps.map(s => s.count);
  assert.deepEqual(
    [ones, tens],
    [
      { place: 0, groups: [7, 8], carried: 0 },
      { place: 1, groups: [4, 3], carried: 1 },
    ],
  );

  const before = picture(counting(ones));
  const after = picture(counting(ones, true));
  assert.deepEqual(
    [times(before, '<path'), times(before, 'fuse'), times(after, 'class="fuse"'), times(after, 'born')],
    [15, 0, 10, 1],
  );
  assert.equal(times(picture(counting(tens)), 'class="lent"'), 1, 'the carried ten is not among the tens');
});

test('82 - 47: two strokes cannot give seven, so a heel bone breaks into ten and seven of the twelve are spent', () => {
  const lend = make('sub', 82, 47).steps[0].count;
  assert.deepEqual(lend, { place: 0, have: 2, take: 7, lend: true });

  const broke = picture(counting(lend, true));
  assert.deepEqual([times(broke, 'break'), times(broke, 'born'), times(broke, 'gone')], [1, 10, 7]);
});
