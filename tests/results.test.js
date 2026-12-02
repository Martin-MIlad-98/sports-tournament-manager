// US-08 Enter a match result + US-09 Validate match results
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyResult, parseGoals, validateGoals, MAX_GOALS } from '../src/logic/results.js';

const scheduled = { id: 1, round: 1, homeTeamId: 1, awayTeamId: 2, homeGoals: null, awayGoals: null, status: 'scheduled' };

test('a valid score marks the match as played and keeps the goals', () => {
  const result = applyResult(scheduled, 2, 1);
  assert.equal(result.ok, true);
  assert.equal(result.match.status, 'played');
  assert.equal(result.match.homeGoals, 2);
  assert.equal(result.match.awayGoals, 1);
});

test('does not change the original match object', () => {
  applyResult(scheduled, 2, 1);
  assert.equal(scheduled.status, 'scheduled');
});

test('accepts 0-0 and digit strings from a form', () => {
  assert.equal(applyResult(scheduled, 0, 0).ok, true);
  const result = applyResult(scheduled, '3', ' 2 ');
  assert.equal(result.match.homeGoals, 3);
  assert.equal(result.match.awayGoals, 2);
});

test('rejects negative, decimal, empty and non-numeric goals', () => {
  for (const bad of [-1, 1.5, '', 'abc', null, undefined, '2x']) {
    const result = applyResult(scheduled, bad, 1);
    assert.equal(result.ok, false, `value: ${String(bad)}`);
    assert.equal(result.status, 400);
  }
});

test('rejects a match that does not exist', () => {
  const result = applyResult(undefined, 1, 0);
  assert.equal(result.ok, false);
  assert.equal(result.status, 404);
});

test('rejects a second first-result for a match already played', () => {
  const played = { ...scheduled, status: 'played', homeGoals: 1, awayGoals: 0 };
  const result = applyResult(played, 3, 3);
  assert.equal(result.ok, false);
  assert.equal(result.status, 409);
});

test('parseGoals only accepts whole numbers >= 0', () => {
  assert.equal(parseGoals(4), 4);
  assert.equal(parseGoals('07'), 7);
  assert.equal(parseGoals(-3), null);
  assert.equal(parseGoals(NaN), null);
});

// ---------- US-09 Validate match results ----------

const cases = [
  // [input, expected error] - an examples table, like the Gherkin Scenario Outline
  [-1, 'Home goals cannot be negative.'],
  ['-3', 'Home goals cannot be negative.'],
  ['abc', 'Home goals must be a number.'],
  ['2x', 'Home goals must be a number.'],
  ['0x10', 'Home goals must be a number.'],
  ['1e2', 'Home goals must be a number.'],
  [true, 'Home goals must be a number.'],
  [[], 'Home goals must be a number.'],
  [Number.NaN, 'Home goals must be a number.'],
  [1.5, 'Home goals must be a whole number.'],
  ['2.5', 'Home goals must be a whole number.'],
  ['', 'Home goals are required.'],
  ['   ', 'Home goals are required.'],
  [null, 'Home goals are required.'],
  [undefined, 'Home goals are required.'],
  [100, `Home goals must be ${MAX_GOALS} or fewer.`],
];

for (const [input, error] of cases) {
  test(`US-09: home goals ${JSON.stringify(input) ?? 'undefined'} -> "${error}"`, () => {
    const result = applyResult(scheduled, input, 1);
    assert.equal(result.ok, false);
    assert.equal(result.status, 400);
    assert.equal(result.error, error);
  });
}

test('US-09: the away score gets its own message', () => {
  assert.equal(applyResult(scheduled, 1, -2).error, 'Away goals cannot be negative.');
  assert.equal(applyResult(scheduled, 1, '').error, 'Away goals are required.');
});

test('US-09: the edges 0 and 99 are accepted', () => {
  assert.deepEqual(validateGoals(0, 'Home goals'), { ok: true, goals: 0 });
  assert.deepEqual(validateGoals('99', 'Home goals'), { ok: true, goals: 99 });
});

test('US-09: a missing match is checked before the scores', () => {
  assert.equal(applyResult(undefined, 'abc', -1).status, 404);
});

test('US-09: a played match is checked before the scores', () => {
  const played = { ...scheduled, status: 'played', homeGoals: 1, awayGoals: 0 };
  assert.equal(applyResult(played, 'abc', -1).status, 409);
});
