// Step definitions for US-14 (Martin). Pure rules: no server and no database needed.
import { Before, Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { assignPositions } from '../../src/logic/headToHead.js';

// Same points, goal difference and goals scored = level (the full rule order is in src/logic/tieBreak.js).
const level = (a, b) => a.points === b.points && a.goalDifference === b.goalDifference && a.goalsFor === b.goalsFor;

Before({ tags: '@head-to-head' }, function () {
  this.headToHead = { rows: [], matches: [], ranked: [] };
});

function levelRows(names) {
  return names.map((name, i) => ({ teamId: i + 1, name, points: 4, goalDifference: 1, goalsFor: 5 }));
}

function idOf(ctx, name) {
  return ctx.rows.find((r) => r.name === name).teamId;
}

Given('{string} and {string} are level on points, goal difference and goals scored', function (a, b) {
  this.headToHead.rows = levelRows([a, b]);
});

Given(
  '{string}, {string} and {string} are level on points, goal difference and goals scored',
  function (a, b, c) {
    this.headToHead.rows = levelRows([a, b, c]);
  },
);

Given('their head-to-head match ended {string} {int} - {int} {string}', function (home, homeGoals, awayGoals, away) {
  const ctx = this.headToHead;
  ctx.matches.push({ homeTeamId: idOf(ctx, home), awayTeamId: idOf(ctx, away), homeGoals, awayGoals, status: 'played' });
});

When('the head-to-head rule ranks the table', function () {
  this.headToHead.ranked = assignPositions(this.headToHead.rows, this.headToHead.matches, level);
});

Then('{string} is ranked {int} and {string} is ranked {int}', function (a, posA, b, posB) {
  const pos = (name) => this.headToHead.ranked.find((r) => r.name === name).position;
  assert.deepEqual([pos(a), pos(b)], [posA, posB]);
});

Then('{string}, {string} and {string} are all ranked {int}', function (a, b, c, position) {
  for (const name of [a, b, c]) {
    assert.equal(this.headToHead.ranked.find((r) => r.name === name).position, position);
  }
});
