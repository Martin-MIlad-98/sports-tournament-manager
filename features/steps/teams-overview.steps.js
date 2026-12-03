// Step definitions for US-04 (Andrew). Self-contained: own app, own temporary database.
import { Before, After, Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../../src/app.js';

async function startApp(db) {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'stm-bdd-overview-'));
  const dataFile = path.join(dir, 'db.json');
  await writeFile(dataFile, JSON.stringify(db));
  const app = await createApp({ dataFile });
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  return {
    dir,
    server,
    async get(url) {
      const response = await fetch(baseUrl + url);
      return { status: response.status, body: await response.json() };
    },
  };
}

Before({ tags: '@teams-overview' }, function () {
  this.overview = { app: null, teams: [] };
});

After({ tags: '@teams-overview' }, async function () {
  if (!this.overview.app) return;
  await new Promise((resolve) => this.overview.app.server.close(resolve));
  await rm(this.overview.app.dir, { recursive: true, force: true });
});

Given('no team has been registered for the overview', async function () {
  this.overview.app = await startApp({ teams: [], players: [], matches: [] });
});

Given('these teams and players are in the overview data:', async function (table) {
  const db = { teams: [], players: [], matches: [] };
  for (const row of table.hashes()) {
    let team = db.teams.find((t) => t.name === row.team);
    if (!team) {
      team = { id: db.teams.length + 1, name: row.team };
      db.teams.push(team);
    }
    if (row.player) {
      db.players.push({ id: db.players.length + 1, teamId: team.id, name: row.player, shirtNumber: Number(row.shirt) });
    }
  }
  this.overview.app = await startApp(db);
});

When('the organiser opens the teams overview', async function () {
  const res = await this.overview.app.get('/api/teams');
  assert.equal(res.status, 200);
  this.overview.teams = res.body;
});

Then('the overview shows no teams', function () {
  assert.deepEqual(this.overview.teams, []);
});

Then('the overview lists these teams:', function (table) {
  const expected = table.hashes().map((r) => [r.team, Number(r.players)]);
  assert.deepEqual(
    this.overview.teams.map((t) => [t.name, t.playerCount]),
    expected,
  );
});

Then('opening {string} shows the shirt numbers {string}', async function (teamName, shirts) {
  const team = this.overview.teams.find((t) => t.name === teamName);
  const res = await this.overview.app.get(`/api/teams/${team.id}`);
  assert.equal(res.body.players.map((p) => p.shirtNumber).join(', '), shirts);
});
