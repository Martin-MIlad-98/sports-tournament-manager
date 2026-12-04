// Step definitions for US-02 and US-03 (Nour). Self-contained: own app, own temporary database.
import { Before, After, Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../../src/app.js';

Before({ tags: '@players' }, async function () {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'stm-bdd-players-'));
  const dataFile = path.join(dir, 'db.json');
  await writeFile(dataFile, JSON.stringify({ teams: [], players: [], matches: [] }));
  const app = await createApp({ dataFile });
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  this.players = {
    dir,
    server,
    teams: new Map(),
    last: null,
    async call(method, url, body) {
      const response = await fetch(baseUrl + url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      return { status: response.status, body: await response.json() };
    },
  };
});

After({ tags: '@players' }, async function () {
  await new Promise((resolve) => this.players.server.close(resolve));
  await rm(this.players.dir, { recursive: true, force: true });
});

async function registerTeam(ctx, name) {
  const res = await ctx.call('POST', '/api/teams', { name });
  assert.equal(res.status, 201, res.body.error);
  ctx.teams.set(name, res.body.id);
  ctx.currentTeam = res.body.id;
}

Given("the captain's team {string} is registered", async function (name) {
  await registerTeam(this.players, name);
});

Given('the squad already has player {string} with shirt number {int}', async function (name, shirt) {
  const res = await this.players.call('POST', `/api/teams/${this.players.currentTeam}/players`, { name, shirtNumber: shirt });
  assert.equal(res.status, 201, res.body.error);
});

When('the captain adds player {string} with shirt number {int}', async function (name, shirt) {
  this.players.last = await this.players.call('POST', `/api/teams/${this.players.currentTeam}/players`, {
    name,
    shirtNumber: shirt,
  });
});

Then('the player is saved', function () {
  assert.equal(this.players.last.status, 201, this.players.last.body.error);
});

Then('the player is rejected with the message {string}', function (message) {
  assert.ok(this.players.last.status >= 400, `expected an error, got ${this.players.last.status}`);
  assert.equal(this.players.last.body.error, message);
});

Then('the squad of {string} lists {string}', async function (teamName, entry) {
  const res = await this.players.call('GET', `/api/teams/${this.players.teams.get(teamName)}/players`);
  const shown = res.body.players.map((p) => `#${p.shirtNumber} ${p.name}`);
  assert.ok(shown.includes(entry), `squad is: ${shown.join(', ')}`);
});

// ---------- US-03 ----------

async function playerIdByName(ctx, name) {
  const res = await ctx.call('GET', `/api/teams/${ctx.currentTeam}/players`);
  const player = res.body.players.find((p) => p.name === name);
  assert.ok(player, `no player named ${name}`);
  return player.id;
}

Given('another team {string} is registered', async function (name) {
  const keep = this.players.currentTeam;
  await registerTeam(this.players, name);
  this.players.currentTeam = keep;
});

Given('the organiser has already generated the fixtures for the squads', async function () {
  const res = await this.players.call('POST', '/api/fixtures/generate');
  assert.equal(res.status, 201, res.body.error);
});

When('the captain changes {string} to {string} with shirt number {int}', async function (oldName, newName, shirt) {
  const id = await playerIdByName(this.players, oldName);
  this.players.last = await this.players.call('PUT', `/api/players/${id}`, { name: newName, shirtNumber: shirt });
});

When('the captain removes {string}', async function (name) {
  const id = await playerIdByName(this.players, name);
  this.players.last = await this.players.call('DELETE', `/api/players/${id}`);
});

Then('the squad of {string} has no players', async function (teamName) {
  const res = await this.players.call('GET', `/api/teams/${this.players.teams.get(teamName)}/players`);
  assert.deepEqual(res.body.players, []);
});
