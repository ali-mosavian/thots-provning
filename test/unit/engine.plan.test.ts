import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SHAFT, plan } from '../../src/engine/scene.ts';

test('an obstacle the plan does not know fails loudly', () => {
  assert.throws(() => plan(['moat']), /Okänt hinder/);
});

// Obstacles once stood 5.6 m apart in a passage 3 m high, each one on the heels of the last: nothing had room to be
// a place.
test('obstacles stand far apart, with floor before each', () => {
  const { doors, gate } = plan(['stones', 'bridge', 'door', 'bars']);
  const all = [...doors, gate];

  for (let i = 1; i < all.length; i++) {
    const before = all[i - 1];
    const apart = all[i].x - before.x;
    assert.ok(apart >= 850, `obstacle ${i} stands ${apart} from the one before`);

    const pit = 'pit' in before ? before.pit : null;
    assert.ok(all[i].x - (pit?.to ?? before.x) >= 400, `obstacle ${i} has too little floor before it`);
  }
});

// The signs of a bridge and of the stones once stood beyond their chasm, where the player who must write on them could
// not reach.
test('the signs of an obstacle with a pit stand on the near side', () => {
  for (const d of plan(['door', 'bars', 'bridge', 'stones']).doors) {
    assert.ok(!d.pit || d.at <= d.pit.from, `${d.kind}: its signs are across the pit`);
  }
});

test('a dark chamber starts with every wall torch dead; any other burns from the start', () => {
  const { doors, gate } = plan(['door', 'bars'], { dark: true });
  assert.ok(
    [...doors, gate].every(d => d.fire === 0),
    'a dark chamber starts with torches burning',
  );

  const lit = plan(['door']);
  assert.ok(lit.doors[0].fire === 1 && lit.gate.fire === 1, 'an ordinary chamber starts dark');
});

test('lifts named one after another ride one shaft: same place, each landing one drop below the last, and the passage goes on at the bottom', () => {
  const { doors, gate, shafts, stretches, ground } = plan(['door', 'lift', 'lift', 'lift']);
  const [door, a, b, c] = doors;
  const [s] = shafts;

  assert.deepEqual(
    [a.x, b.x, c.x].map(x => x - a.x),
    [0, 0, 0],
  );
  assert.deepEqual(
    [door, a, b, c, gate].map(d => d.depth),
    [0, 0, SHAFT.drop, 2 * SHAFT.drop, 3 * SHAFT.drop],
  );

  // where the player stops, which must be on the lift
  const stand = a.x - 125;
  assert.ok(stand > s.from && stand < s.to, 'the player does not stand on the lift');
  assert.equal(ground(stand), 0);

  a.o = 1;
  assert.equal(ground(stand), SHAFT.drop, 'the lift did not carry the player down');

  b.o = 1;
  c.o = 1;
  assert.equal(ground(stand), ground(gate.x), 'the lift does not land level with the passage below');
  assert.deepEqual(
    stretches.map(p => p.depth),
    [0, 3 * SHAFT.drop],
  );
});
