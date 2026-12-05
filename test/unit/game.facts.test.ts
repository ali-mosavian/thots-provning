import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { BUDGET, FACTS, FAST, NEW, createFacts, mergeFacts } from '../../src/game/facts.ts';
import { DAY, memoryStorage } from '../../src/game/progress.ts';
import { fact } from '../../src/math/table.ts';

describe('the table: 55 facts, the easy tables met first and the hard ones last, each taught with the right product', () => {
  test('55 facts, the easy tables first and the hard ones last', () => {
    assert.equal(new Set(FACTS).size, 55);
    assert.equal(FACTS[0], '1x1');
    assert.deepEqual(FACTS.slice(-6).sort(), ['6x6', '6x7', '6x8', '7x7', '7x8', '8x8']);
  });

  test('each fact is taught with the right product, in either order', () => {
    for (const k of FACTS) {
      for (const flip of [false, true]) {
        const f = fact(k, flip);
        assert.equal(f.v, f.a * f.b);
        assert.equal(f.pic.rows * f.pic.cols, f.v, `${k}: the grid is not the fact`);
        assert.ok(
          f.say.includes(String(f.v)) && !/undefined|NaN/.test(f.say),
          `${k}: "${f.say}" does not reach ${f.v}`,
        );
      }
    }
  });

  test('6 · 7 is worked out from five times', () => {
    assert.equal(fact('6x7').say.replace(/ /g, ' '), 'Fem gånger, och en till: 5 · 7 = 35, och 35 + 7 = 42.');
  });
});

test('a round of the table, and the wall it leaves', () => {
  let t = 1e12;
  const store = memoryStorage();
  const facts = createFacts(store, () => t);
  const round = facts.round();

  const ask = (): string => {
    const key = round.next(0);
    if (key === null) throw new Error('the round ended early');
    return key;
  };

  // known at once and quickly: gold, and not asked again for days
  assert.equal(round.next(0), '1x1');
  assert.equal(round.answer('1x1', true, FAST), 'fast');
  assert.equal(facts.stone('1x1'), 'gold');

  // right but slow is not yet known by heart
  const slow = ask();
  assert.equal(round.answer(slow, true, FAST + 1), 'slow');
  assert.equal(facts.stone(slow), 'lit');

  // a miss comes back after two others, then after five more, and is then due tomorrow
  const missed = ask();
  assert.equal(round.answer(missed, false, 900), 'miss');
  assert.equal(facts.stone(missed), 'learning');

  // how many others are asked, and answered right, before the missed one is
  const until = (): number => {
    let others = 0;
    for (let k = ask(); k != missed; k = ask()) {
      round.answer(k, true, 900);
      others++;
    }
    return others;
  };
  assert.equal(until(), 2, 'a missed fact did not come back after two others');
  assert.equal(round.answer(missed, true, 900), 'again');
  assert.equal(until(), 5, 'a fact right once did not come back after five more');
  assert.equal(round.answer(missed, true, 900), 'learned');
  assert.equal(facts.stone(missed), 'lit');

  t += DAY;
  assert.equal(facts.stone(missed), 'lit due');
  t -= DAY;

  // no more than a few facts are learned at once: with that many missed, nothing unseen is brought in
  const before = facts.counts().unseen;
  for (let i = 0; i < NEW; i++) round.answer(ask(), false, 900);
  assert.equal(facts.counts().unseen, before - NEW);

  // too few for any of them to be learned
  const gold = facts.of('1x1').box;
  for (let i = 0; i < 5; i++) round.answer(ask(), true, 900);
  assert.equal(
    facts.counts().unseen,
    before - NEW,
    'new facts were brought in while others were still being learned',
  );
  assert.equal(facts.of('1x1').box, gold, 'a fact asked only to fill a gap moved up');

  // past the budget nothing new comes, and the round ends once nothing is being learned
  let asked = 0;
  for (let k = round.next(BUDGET); k; k = round.next(BUDGET)) {
    assert.ok(asked < 40, 'the round never ends');
    round.answer(k, true, 900);
    asked++;
  }
  assert.equal(facts.counts().unseen, before - NEW);

  // the wall is kept between visits, and what is due is asked first the next day
  const again = createFacts(store, () => t + DAY);
  assert.equal(again.stone('1x1'), 'gold');
  assert.equal(again.round().next(0), slow);
});

test('the wall of the table merges fact by fact', () => {
  const here = { '6x7': { box: 2, due: 5 }, '2x2': { box: 1, due: 9 } };
  const there = { '6x7': { box: 0, due: 0 }, '2x2': { box: 1, due: 12 }, '3x3': { box: 3, due: 1 } };

  assert.deepEqual(mergeFacts(here, there), {
    '6x7': { box: 2, due: 5 },
    '2x2': { box: 1, due: 12 },
    '3x3': { box: 3, due: 1 },
  });
});
