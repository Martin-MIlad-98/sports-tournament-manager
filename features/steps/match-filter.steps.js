// Step definitions for US-15 (Omar). Self-contained: own app, own temporary database.
import { Before, After, Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../../src/app.js';

Before({ tags: '@match-filter' }, async function () {
  this.matchFilter = { dir: await mkdtemp(path.join(os.tmpdir(), 'stm-bdd-filter-')), server: null, last: null };
});

After({ tags: '@match-filter' }, async function () {
  if (this.matchFilter.server) await new Promise((resolve) => this.matchFilter.server.close(resolve));
  await rm(this.matchFilter.dir, { recursive: true, force: true });
});

async function call(ctx, method, url, body) {
  const response = await fetch(ctx.baseUrl + url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: response.status, body: await response.json() };
}

const shownMatches = (ctx) => ctx.last.body.rounds.flatMap((r) => r.matches);

Given('a filter tournament with the teams {string}', async function (names) {
  const ctx = this.matchFilter;
  const teams = names.split(',').map((name, i) => ({ id: i + 1, name: name.trim() }));
  const dataFile = path.join(ctx.dir, 'db.json');
  await writeFile(dataFile, JSON.stringify({ teams, players: [], matches: [] }));
  const app = await createApp({ dataFile });
  ctx.server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  ctx.baseUrl = `http://127.0.0.1:${ctx.server.address().port}`;
});

Given('the filter tournament fixtures are generated', async function () {
  const res = await call(this.matchFilter, 'POST', '/api/fixtures/generate');
  assert.equal(res.status, 201);
});

Given('the first filter match ended {int} - {int}', async function (home, away) {
  const fixtures = await call(this.matchFilter, 'GET', '/api/fixtures');
  const match = fixtures.body.rounds[0].matches[0];
  const res = await call(this.matchFilter, 'PUT', `/api/matches/${match.id}/result`, { homeGoals: home, awayGoals: away });
  assert.equal(res.status, 200);
});

When('the spectator shows the {string} matches', async function (show) {
  this.matchFilter.last = await call(this.matchFilter, 'GET', `/api/fixtures/view?show=${show}`);
});

Then('the spectator sees {int} match(es)', function (count) {
  assert.equal(this.matchFilter.last.status, 200);
  assert.equal(shownMatches(this.matchFilter).length, count);
});

Then('every match shown has a final score', function () {
  for (const m of shownMatches(this.matchFilter)) {
    assert.equal(m.status, 'played');
    assert.equal(Number.isInteger(m.homeGoals) && Number.isInteger(m.awayGoals), true);
  }
});

Then('every match shown has only the two team names', function () {
  for (const m of shownMatches(this.matchFilter)) {
    assert.equal('homeGoals' in m || 'awayGoals' in m, false);
    assert.ok(m.homeTeam && m.awayTeam);
  }
});

Then('the filter is refused with the message {string}', function (message) {
  assert.equal(this.matchFilter.last.status, 400);
  assert.equal(this.matchFilter.last.body.error, message);
});

// US-21 Filter fixtures by team (Omar). Uses the same tournament and helpers as US-15.
async function teamIdOf(ctx, name) {
  const teams = await call(ctx, 'GET', '/api/teams');
  const team = teams.body.find((t) => t.name === name);
  assert.ok(team, `no team called ${name}`);
  return team.id;
}

When('the spectator shows the {string} matches of {string}', async function (show, team) {
  const ctx = this.matchFilter;
  ctx.show = show;
  ctx.last = await call(ctx, 'GET', `/api/fixtures/view?show=${show}&team=${await teamIdOf(ctx, team)}`);
});

When('the spectator chooses {string}', async function (allTeams) {
  assert.equal(allTeams, 'All teams');
  const ctx = this.matchFilter;
  ctx.last = await call(ctx, 'GET', `/api/fixtures/view?show=${ctx.show ?? 'all'}&team=`);
});

When('the spectator asks for the matches of team id {int}', async function (teamId) {
  this.matchFilter.last = await call(this.matchFilter, 'GET', `/api/fixtures/view?team=${teamId}`);
});

Then('every match shown involves {string}', function (team) {
  for (const m of shownMatches(this.matchFilter)) {
    assert.ok(m.homeTeam === team || m.awayTeam === team, `${m.homeTeam} v ${m.awayTeam} does not involve ${team}`);
  }
});

Then('the team filter is refused with status {int} and the message {string}', function (status, message) {
  assert.equal(this.matchFilter.last.status, status);
  assert.equal(this.matchFilter.last.body.error, message);
});
