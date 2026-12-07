// Step definitions for US-12 (Nour). Self-contained: own app, own temporary database.
import { Before, After, Given, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../../src/app.js';

Before({ tags: '@points' }, async function () {
  this.points = { dir: await mkdtemp(path.join(os.tmpdir(), 'stm-bdd-points-')), server: null, teams: [], matches: [] };
});

After({ tags: '@points' }, async function () {
  if (this.points.server) await new Promise((resolve) => this.points.server.close(resolve));
  await rm(this.points.dir, { recursive: true, force: true });
});

async function call(ctx, method, url, body) {
  const response = await fetch(ctx.baseUrl + url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: response.status, body: await response.json() };
}

// The tournament gets one scheduled match for every pair of teams, so any pair can be played.
Given('a points tournament with the teams {string}', async function (names) {
  const ctx = this.points;
  ctx.teams = names.split(',').map((name, i) => ({ id: i + 1, name: name.trim() }));
  const matches = [];
  for (let i = 0; i < ctx.teams.length; i += 1) {
    for (let j = i + 1; j < ctx.teams.length; j += 1) {
      matches.push({ id: matches.length + 1, round: matches.length + 1, homeTeamId: ctx.teams[i].id, awayTeamId: ctx.teams[j].id, homeGoals: null, awayGoals: null, status: 'scheduled' });
    }
  }
  ctx.matches = matches;
  const dataFile = path.join(ctx.dir, 'db.json');
  await writeFile(dataFile, JSON.stringify({ teams: ctx.teams, players: [], matches }));
  const app = await createApp({ dataFile });
  ctx.server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  ctx.baseUrl = `http://127.0.0.1:${ctx.server.address().port}`;
});

function matchId(ctx, home, away) {
  const id = (name) => ctx.teams.find((t) => t.name === name).id;
  return ctx.matches.find((m) => m.homeTeamId === id(home) && m.awayTeamId === id(away)).id;
}

async function standings(ctx) {
  return (await call(ctx, 'GET', '/api/standings')).body;
}

Given('the points match {string} v {string} ends {int} - {int}', async function (home, away, homeGoals, awayGoals) {
  const res = await call(this.points, 'PUT', `/api/matches/${matchId(this.points, home, away)}/result`, { homeGoals, awayGoals });
  assert.equal(res.status, 200);
});

Then('the points table shows {string} with {int} points and {string} with {int} points', async function (a, pointsA, b, pointsB) {
  const table = await standings(this.points);
  const points = (name) => table.find((r) => r.name === name).points;
  assert.deepEqual([points(a), points(b)], [pointsA, pointsB]);
});

Then('{string} shows 0 in every column of the points table', async function (team) {
  const row = (await standings(this.points)).find((r) => r.name === team);
  for (const column of ['played', 'won', 'drawn', 'lost', 'goalsFor', 'goalsAgainst', 'goalDifference', 'points']) {
    assert.equal(row[column], 0, column);
  }
});

Then('the points table order is {string}', async function (expected) {
  const table = await standings(this.points);
  assert.equal(table.map((r) => `${r.position} ${r.name}`).join(', '), expected);
});
