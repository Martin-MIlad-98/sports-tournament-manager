// US-12 Calculate points correctly (+ the full table order from US-13 and US-14)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateStandings, POINTS } from '../src/logic/standings.js';

const teams = [
  { id: 1, name: 'Alpha' },
  { id: 2, name: 'Bravo' },
  { id: 3, name: 'Charlie' },
  { id: 4, name: 'Delta' },
];
const played = (id, homeTeamId, awayTeamId, homeGoals, awayGoals) => ({ id, round: 1, homeTeamId, awayTeamId, homeGoals, awayGoals, status: 'played' });
const rowOf = (table, name) => table.find((r) => r.name === name);

test('the official rule: win 3, draw 1, loss 0', () => {
  assert.deepEqual(POINTS, { win: 3, draw: 1, loss: 0 });
});

// Examples table: [home goals, away goals, home points, away points]
const results = [
  [2, 1, 3, 0],
  [0, 3, 0, 3],
  [1, 1, 1, 1],
  [0, 0, 1, 1],
];

for (const [homeGoals, awayGoals, homePoints, awayPoints] of results) {
  test(`a ${homeGoals}-${awayGoals} result gives ${homePoints} and ${awayPoints} points`, () => {
    const table = calculateStandings(teams.slice(0, 2), [played(1, 1, 2, homeGoals, awayGoals)]);
    assert.equal(rowOf(table, 'Alpha').points, homePoints);
    assert.equal(rowOf(table, 'Bravo').points, awayPoints);
  });
}

test('won, drawn, lost, goals and goal difference are counted for both teams', () => {
  const table = calculateStandings(teams.slice(0, 3), [played(1, 1, 2, 3, 1), played(2, 3, 1, 2, 2)]);
  const alpha = rowOf(table, 'Alpha');
  assert.deepEqual(
    [alpha.played, alpha.won, alpha.drawn, alpha.lost, alpha.goalsFor, alpha.goalsAgainst, alpha.goalDifference, alpha.points],
    [2, 1, 1, 0, 5, 3, 2, 4],
  );
});

test('teams that have not played show 0 in every column', () => {
  const table = calculateStandings(teams, [played(1, 1, 2, 1, 0)]);
  const delta = rowOf(table, 'Delta');
  for (const column of ['played', 'won', 'drawn', 'lost', 'goalsFor', 'goalsAgainst', 'goalDifference', 'points']) {
    assert.equal(delta[column], 0, column);
  }
});

test('scheduled matches and matches of unknown teams are ignored', () => {
  const scheduled = { id: 2, round: 1, homeTeamId: 1, awayTeamId: 2, homeGoals: null, awayGoals: null, status: 'scheduled' };
  const table = calculateStandings(teams.slice(0, 2), [scheduled, played(3, 1, 99, 5, 0)]);
  assert.equal(rowOf(table, 'Alpha').played, 0);
});

test('standings come from the saved results, so a corrected result changes the table', () => {
  const before = calculateStandings(teams.slice(0, 2), [played(1, 1, 2, 2, 1)]);
  const after = calculateStandings(teams.slice(0, 2), [played(1, 1, 2, 0, 2)]);
  assert.equal(rowOf(before, 'Alpha').points, 3);
  assert.equal(rowOf(after, 'Alpha').points, 0);
  assert.equal(after[0].name, 'Bravo');
});

test('the table is ordered by points, goal difference, goals scored, then head-to-head', () => {
  const matches = [
    played(1, 1, 2, 1, 0), // Alpha beats Bravo
    played(2, 3, 4, 3, 0), // Charlie beats Delta 3-0
    played(3, 2, 4, 2, 1), // Bravo beats Delta
    played(4, 1, 3, 0, 1), // Charlie beats Alpha
  ];
  const table = calculateStandings(teams, matches);
  assert.deepEqual(table.map((r) => [r.position, r.name]), [
    [1, 'Charlie'], // 6 points
    [2, 'Bravo'], // 3 points, GD 0, 2 goals scored
    [3, 'Alpha'], // 3 points, GD 0, 1 goal scored
    [4, 'Delta'], // 0 points
  ]);
});

test('head-to-head decides two teams equal on points, goal difference and goals scored', () => {
  // Alpha and Bravo: both 3 points, GD 0, GF 2. Bravo won their match, so Bravo is above.
  const matches = [played(1, 1, 2, 1, 2), played(2, 1, 3, 1, 0), played(3, 2, 3, 0, 1)];
  const table = calculateStandings(teams.slice(0, 3), matches);
  assert.deepEqual(table.map((r) => [r.position, r.name]), [
    [1, 'Bravo'],
    [2, 'Alpha'],
    [3, 'Charlie'],
  ]);
});

test('before any match, every team shares position 1, listed by name', () => {
  const table = calculateStandings([teams[2], teams[0], teams[1]], []);
  assert.deepEqual(table.map((r) => [r.position, r.name, r.sharedPosition]), [
    [1, 'Alpha', true],
    [1, 'Bravo', true],
    [1, 'Charlie', true],
  ]);
});
