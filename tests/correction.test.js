// US-10 Correct a wrong result
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyCorrection } from '../src/logic/correction.js';

const played = { id: 4, round: 2, homeTeamId: 1, awayTeamId: 2, homeGoals: 2, awayGoals: 1, status: 'played' };

test('a played match gets the new score', () => {
  const result = applyCorrection(played, 1, 1);
  assert.equal(result.ok, true);
  assert.equal(result.match.homeGoals, 1);
  assert.equal(result.match.awayGoals, 1);
  assert.equal(result.match.status, 'played');
});

test('the match keeps its id, round and teams, so it keeps its place in the fixture list', () => {
  const { match } = applyCorrection(played, 0, 3);
  assert.equal(match.id, 4);
  assert.equal(match.round, 2);
  assert.equal(match.homeTeamId, 1);
  assert.equal(match.awayTeamId, 2);
});

test('does not change the original match object', () => {
  applyCorrection(played, 0, 0);
  assert.equal(played.homeGoals, 2);
});

test('accepts digit strings from the form', () => {
  const { match } = applyCorrection(played, '3', ' 0 ');
  assert.deepEqual([match.homeGoals, match.awayGoals], [3, 0]);
});

// Examples table: [match, home, away, expected status, expected message]
const refused = [
  [undefined, 1, 0, 404, 'Match not found.'],
  [{ ...played, status: 'scheduled', homeGoals: null, awayGoals: null }, 1, 0, 409, 'This match has no result yet. Enter the result first.'],
  [played, -1, 0, 400, 'Home goals cannot be negative.'],
  [played, 1, 'abc', 400, 'Away goals must be a number.'],
  [played, 1.5, 0, 400, 'Home goals must be a whole number.'],
  [played, '', 0, 400, 'Home goals are required.'],
  [played, 2, 1, 400, 'The new score is the same as the saved score.'],
];

for (const [match, home, away, status, message] of refused) {
  test(`refused with ${status}: ${message}`, () => {
    const result = applyCorrection(match, home, away);
    assert.equal(result.ok, false);
    assert.equal(result.status, status);
    assert.equal(result.error, message);
  });
}
