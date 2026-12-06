// US-13 Break ties by goal difference and goals scored
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compareStandings, isLevel, rankOrder } from '../src/logic/tieBreak.js';

const row = (name, points, goalDifference, goalsFor) => ({ name, points, goalDifference, goalsFor });

// Examples table: [team A, team B, which one ranks higher, the rule that decides]
const examples = [
  [row('A', 6, 1, 4), row('B', 3, 5, 9), 'A', 'more points wins before anything else'],
  [row('A', 4, 3, 5), row('B', 4, 1, 8), 'A', 'equal points: better goal difference'],
  [row('A', 4, -1, 2), row('B', 4, 0, 1), 'B', 'equal points: goal difference can be negative'],
  [row('A', 4, 2, 6), row('B', 4, 2, 7), 'B', 'equal points and goal difference: more goals scored'],
  [row('A', 0, 0, 0), row('B', 0, 0, 0), 'level', 'nothing separates them (head-to-head decides, US-14)'],
];

for (const [a, b, expected, rule] of examples) {
  test(`compareStandings: ${rule}`, () => {
    const result = compareStandings(a, b);
    if (expected === 'A') assert.ok(result < 0, `expected A above B, got ${result}`);
    if (expected === 'B') assert.ok(result > 0, `expected B above A, got ${result}`);
    if (expected === 'level') assert.equal(result, 0);
  });
}

test('the comparison is symmetric: swapping the teams flips the sign', () => {
  const a = row('A', 4, 3, 5);
  const b = row('B', 4, 1, 8);
  assert.equal(Math.sign(compareStandings(a, b)), -Math.sign(compareStandings(b, a)));
});

test('isLevel is true only when points, goal difference and goals scored are all equal', () => {
  assert.equal(isLevel(row('A', 4, 2, 6), row('B', 4, 2, 6)), true);
  assert.equal(isLevel(row('A', 4, 2, 6), row('B', 4, 2, 7)), false);
  assert.equal(isLevel(row('A', 4, 2, 6), row('B', 4, 3, 6)), false);
  assert.equal(isLevel(row('A', 4, 2, 6), row('B', 5, 2, 6)), false);
});

test('rankOrder sorts a whole table and keeps level teams in name order', () => {
  const table = [row('Delta', 3, 0, 2), row('Bravo', 4, 1, 3), row('Alpha', 3, 0, 2), row('Charlie', 4, 1, 5)];
  assert.deepEqual(
    rankOrder(table).map((r) => r.name),
    ['Charlie', 'Bravo', 'Alpha', 'Delta'],
  );
});

test('rankOrder does not change the table it receives', () => {
  const table = [row('B', 0, 0, 0), row('A', 3, 1, 1)];
  rankOrder(table);
  assert.deepEqual(table.map((r) => r.name), ['B', 'A']);
});
