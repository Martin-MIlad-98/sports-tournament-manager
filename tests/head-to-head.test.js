// US-14 Break ties by head-to-head
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { headToHeadWinner, assignPositions } from '../src/logic/headToHead.js';

// The test uses its own "level" rule (same points, goal difference and goals scored),
// so these tests do not depend on another file.
const level = (a, b) => a.points === b.points && a.goalDifference === b.goalDifference && a.goalsFor === b.goalsFor;
const row = (teamId, name, points = 4) => ({ teamId, name, points, goalDifference: 1, goalsFor: 5 });
const played = (homeTeamId, awayTeamId, homeGoals, awayGoals) => ({ homeTeamId, awayTeamId, homeGoals, awayGoals, status: 'played' });

const A = row(1, 'Alpha');
const B = row(2, 'Bravo');
const C = row(3, 'Charlie');

// Examples table: [their match, positions of Alpha and Bravo, why]
const examples = [
  [played(1, 2, 2, 1), [1, 1], [1, 2], 'Alpha beat Bravo at home'],
  [played(2, 1, 0, 3), [1, 1], [1, 2], 'Alpha beat Bravo away'],
  [played(1, 2, 0, 1), [2, 1], [2, 1], 'Bravo beat Alpha, so Bravo moves above'],
  [played(1, 2, 2, 2), [1, 1], [1, 1], 'a draw: they share the rank'],
];

for (const [match, , expected, why] of examples) {
  test(`two level teams: ${why}`, () => {
    const ranked = assignPositions([A, B], [match], level);
    const pos = (name) => ranked.find((r) => r.name === name).position;
    assert.deepEqual([pos('Alpha'), pos('Bravo')], expected);
  });
}

test('the winner is listed first when it moves above the other team', () => {
  const ranked = assignPositions([A, B], [played(1, 2, 0, 1)], level);
  assert.deepEqual(ranked.map((r) => r.name), ['Bravo', 'Alpha']);
  assert.deepEqual(ranked.map((r) => r.sharedPosition), [false, false]);
});

test('a draw marks both rows as sharing the position', () => {
  const ranked = assignPositions([A, B], [played(1, 2, 1, 1)], level);
  assert.deepEqual(ranked.map((r) => r.sharedPosition), [true, true]);
});

test('if the two teams have not played each other yet, they share the rank', () => {
  const ranked = assignPositions([A, B], [], level);
  assert.deepEqual(ranked.map((r) => r.position), [1, 1]);
});

test('a scheduled (not played) match between them is ignored', () => {
  const scheduled = { homeTeamId: 1, awayTeamId: 2, homeGoals: null, awayGoals: null, status: 'scheduled' };
  assert.equal(headToHeadWinner(A, B, [scheduled]), null);
});

test('three or more level teams share the same rank, even if one won their match', () => {
  const ranked = assignPositions([A, B, C], [played(1, 2, 3, 0)], level);
  assert.deepEqual(ranked.map((r) => r.position), [1, 1, 1]);
});

test('positions after a shared rank skip ahead (1, 2, 2, 4)', () => {
  const top = { ...row(4, 'Delta'), points: 9 };
  const last = { ...row(5, 'Echo'), points: 0 };
  const ranked = assignPositions([top, A, B, last], [played(1, 2, 1, 1)], level);
  assert.deepEqual(ranked.map((r) => r.position), [1, 2, 2, 4]);
});

test('teams that are not level keep the order they arrive in', () => {
  const top = { ...row(4, 'Delta'), points: 9 };
  const ranked = assignPositions([top, A], [], level);
  assert.deepEqual(ranked.map((r) => [r.name, r.position]), [['Delta', 1], ['Alpha', 2]]);
});

test('headToHeadWinner returns the winning team id from either side', () => {
  assert.equal(headToHeadWinner(A, B, [played(1, 2, 2, 0)]), 1);
  assert.equal(headToHeadWinner(A, B, [played(2, 1, 2, 0)]), 2);
  assert.equal(headToHeadWinner(A, B, [played(1, 3, 2, 0)]), null);
});

test('assignPositions does not change the rows it receives', () => {
  const rows = [A, B];
  assignPositions(rows, [played(1, 2, 0, 1)], level);
  assert.equal('position' in A, false);
  assert.deepEqual(rows.map((r) => r.name), ['Alpha', 'Bravo']);
});

test('an empty table stays empty', () => {
  assert.deepEqual(assignPositions([], [], level), []);
});
