// Step definitions for US-07 (Omar). Self-contained: own app, own temporary database.
import { Before, After, Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../../src/app.js';

Before({ tags: '@rounds' }, async function () {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'stm-bdd-rounds-'));
  this.rounds = { dir, server: null, fixtures: null, summary: null };
});

After({ tags: '@rounds' }, async function () {
  if (this.rounds.server) await new Promise((resolve) => this.rounds.server.close(resolve));
  await rm(this.rounds.dir, { recursive: true, force: true });
});

async function call(ctx, method, url, body) {
  // No cookies, no tokens: every request is an anonymous spectator.
  const response = await fetch(ctx.baseUrl + url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: response.status, body: await response.json() };
}

Given('a spectator tournament with the teams {string}', async function (names) {
  const teams = names.split(',').map((name, i) => ({ id: i + 1, name: name.trim() }));
  const dataFile = path.join(this.rounds.dir, 'db.json');
  await writeFile(dataFile, JSON.stringify({ teams, players: [], matches: [] }));
  const app = await createApp({ dataFile });
  this.rounds.server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  this.rounds.baseUrl = `http://127.0.0.1:${this.rounds.server.address().port}`;
});

Given('its fixtures have been generated', async function () {
  const res = await call(this.rounds, 'POST', '/api/fixtures/generate');
  assert.equal(res.status, 201);
});

Given('the first match of round {int} ended {int} - {int}', async function (round, home, away) {
  const fixtures = await call(this.rounds, 'GET', '/api/fixtures');
  const match = fixtures.body.rounds.find((r) => r.round === round).matches[0];
  const res = await call(this.rounds, 'PUT', `/api/matches/${match.id}/result`, { homeGoals: home, awayGoals: away });
  assert.equal(res.status, 200);
});

When('a spectator views the fixtures without logging in', async function () {
  const fixtures = await call(this.rounds, 'GET', '/api/fixtures');
  const summary = await call(this.rounds, 'GET', '/api/fixtures/rounds');
  assert.equal(fixtures.status, 200);
  assert.equal(summary.status, 200);
  this.rounds.fixtures = fixtures.body;
  this.rounds.summary = summary.body;
});

Then('the spectator sees rounds {int}, {int} and {int}', function (a, b, c) {
  assert.deepEqual(this.rounds.fixtures.rounds.map((r) => r.round), [a, b, c]);
});

Then('every round shows {int} matches with both team names and the status {string}', function (count, status) {
  for (const round of this.rounds.fixtures.rounds) {
    assert.equal(round.matches.length, count);
    for (const match of round.matches) {
      assert.ok(match.homeTeam && match.awayTeam, 'both team names are shown');
      assert.equal(match.status, status);
    }
  }
});

Then('round {int} is shown as {string} with {string}', function (round, status, label) {
  const summary = this.rounds.summary.rounds.find((r) => r.round === round);
  assert.equal(summary.status, status);
  assert.equal(summary.label, label);
});

Then('round {int} is marked as the next round', function (round) {
  const next = this.rounds.summary.rounds.filter((r) => r.isNext).map((r) => r.round);
  assert.deepEqual(next, [round]);
});
