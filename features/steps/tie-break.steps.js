// Step definitions for US-13 (Andrew). Pure rules: no server and no database needed.
import { Before, Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { rankOrder, isLevel } from '../../src/logic/tieBreak.js';

Before({ tags: '@tie-break' }, function () {
  this.tieBreak = { rows: [], ordered: [] };
});

Given('the tie-break rows', function (dataTable) {
  this.tieBreak.rows = dataTable.hashes().map((r) => ({
    name: r.team,
    points: Number(r.points),
    goalDifference: Number(r['goal difference']),
    goalsFor: Number(r['goals scored']),
  }));
});

When('the tie-break rules order the teams', function () {
  this.tieBreak.ordered = rankOrder(this.tieBreak.rows);
});

Then('the tie-break order is {string}', function (order) {
  assert.equal(this.tieBreak.ordered.map((r) => r.name).join(', '), order);
});

Then('the tie-break rules say {string} and {string} are still level', function (first, second) {
  const find = (name) => this.tieBreak.rows.find((r) => r.name === name);
  assert.equal(isLevel(find(first), find(second)), true);
});
