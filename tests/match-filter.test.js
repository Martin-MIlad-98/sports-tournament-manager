// US-15 View upcoming and past matches
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseView, filterRounds } from '../src/logic/matchFilter.js';

const rounds = [
  {
    round: 1,
    resting: [],
    matches: [
      { id: 1, homeTeam: 'Alpha', awayTeam: 'Bravo', homeGoals: 2, awayGoals: 1, status: 'played' },
      { id: 2, homeTeam: 'Charlie', awayTeam: 'Delta', homeGoals: null, awayGoals: null, status: 'scheduled' },
    ],
  },
  {
    round: 2,
    resting: [],
    matches: [{ id: 3, homeTeam: 'Alpha', awayTeam: 'Charlie', homeGoals: null, awayGoals: null, status: 'scheduled' }],
  },
];

// Examples table: [what the page sends, the view used]
const views = [
  [undefined, 'all'],
  ['', 'all'],
  ['all', 'all'],
  ['upcoming', 'upcoming'],
  ['played', 'played'],
  [' Played ', 'played'],
];

for (const [input, expected] of views) {
  test(`parseView(${JSON.stringify(input)}) gives "${expected}"`, () => {
    assert.deepEqual(parseView(input), { ok: true, view: expected });
  });
}

test('an unknown view is refused with a clear message', () => {
  assert.deepEqual(parseView('finished'), { ok: false, error: 'Show must be all, upcoming or played.' });
});

test('"played" keeps only played matches with their final score', () => {
  const result = filterRounds(rounds, 'played');
  assert.equal(result.length, 1);
  assert.deepEqual(result[0].matches.map((m) => [m.id, m.homeGoals, m.awayGoals]), [[1, 2, 1]]);
});

test('"upcoming" keeps only scheduled matches and shows only the two team names', () => {
  const result = filterRounds(rounds, 'upcoming');
  assert.deepEqual(result.map((r) => r.round), [1, 2]);
  assert.deepEqual(result[0].matches[0], { id: 2, homeTeam: 'Charlie', awayTeam: 'Delta', status: 'scheduled' });
});

test('rounds with no matches left are dropped', () => {
  assert.deepEqual(filterRounds(rounds, 'played').map((r) => r.round), [1]);
});

test('"all" returns every round unchanged', () => {
  assert.deepEqual(filterRounds(rounds, 'all'), rounds);
});

test('does not change the rounds it receives', () => {
  filterRounds(rounds, 'upcoming');
  assert.equal(rounds[0].matches.length, 2);
  assert.equal(rounds[0].matches[1].homeGoals, null);
});
