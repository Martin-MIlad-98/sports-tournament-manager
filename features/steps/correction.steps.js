// Step definitions for US-10 (Kiro). Self-contained: own app, own temporary database.
import { Before, After, Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../../src/app.js';

Before({ tags: '@correction' }, async function () {
  this.correction = { dir: await mkdtemp(path.join(os.tmpdir(), 'stm-bdd-correction-')), server: null, last: null };
});

After({ tags: '@correction' }, async function () {
  if (this.correction.server) await new Promise((resolve) => this.correction.server.close(resolve));
  await rm(this.correction.dir, { recursive: true, force: true });
});

async function call(ctx, method, url, body) {
  const response = await fetch(ctx.baseUrl + url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: response.status, body: await response.json() };
}

function asTyped(text) {
  return /^-?\d+$/.test(text) ? Number(text) : text;
}

Given('a correction tournament where {string} beat {string} {int} - {int} in round {int}', async function (home, away, homeGoals, awayGoals, round) {
  const ctx = this.correction;
  const dataFile = path.join(ctx.dir, 'db.json');
  const db = {
    teams: [
      { id: 1, name: home },
      { id: 2, name: away },
    ],
    players: [],
    matches: [{ id: 1, round, homeTeamId: 1, awayTeamId: 2, homeGoals, awayGoals, status: 'played' }],
  };
  await writeFile(dataFile, JSON.stringify(db));
  const app = await createApp({ dataFile });
  ctx.server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  ctx.baseUrl = `http://127.0.0.1:${ctx.server.address().port}`;
});

When('the organiser corrects the result to {int} - {int}', async function (home, away) {
  this.correction.last = await call(this.correction, 'PUT', '/api/matches/1/correction', { homeGoals: home, awayGoals: away });
});

When('the organiser corrects the result to {string} - {string}', async function (home, away) {
  this.correction.last = await call(this.correction, 'PUT', '/api/matches/1/correction', {
    homeGoals: asTyped(home),
    awayGoals: asTyped(away),
  });
});

Then('the correction is saved as {int} - {int}', function (home, away) {
  assert.equal(this.correction.last.status, 200);
  assert.deepEqual([this.correction.last.body.homeGoals, this.correction.last.body.awayGoals], [home, away]);
});

Then('the correction is refused with the message {string}', function (message) {
  assert.ok(this.correction.last.status >= 400, `expected an error, got ${this.correction.last.status}`);
  assert.equal(this.correction.last.body.error, message);
});

Then('the correction standings show {string} with {int} points and {string} with {int} points', async function (first, firstPoints, second, secondPoints) {
  const res = await call(this.correction, 'GET', '/api/standings');
  const points = (name) => res.body.find((row) => row.name === name).points;
  assert.deepEqual([points(first), points(second)], [firstPoints, secondPoints]);
});

Then('the correction standings still show {string} with {int} points', async function (team, points) {
  const res = await call(this.correction, 'GET', '/api/standings');
  assert.equal(res.body.find((row) => row.name === team).points, points);
});

Then('the corrected match is still the first match of round {int}', async function (round) {
  const res = await call(this.correction, 'GET', '/api/fixtures');
  const first = res.body.rounds.find((r) => r.round === round).matches[0];
  assert.equal(first.id, 1);
  assert.equal(first.status, 'played');
});

// US-19: the fixture list shows which match was corrected.
async function firstMatch(ctx) {
  const res = await call(ctx, 'GET', '/api/fixtures');
  return res.body.rounds[0].matches[0];
}

Then('the fixture list marks the match as corrected', async function () {
  assert.equal((await firstMatch(this.correction)).corrected, true);
});

Then('the fixture list does not mark the match as corrected', async function () {
  assert.equal((await firstMatch(this.correction)).corrected, false);
});

Then('the fixture list shows the score {int} - {int}', async function (home, away) {
  const match = await firstMatch(this.correction);
  assert.deepEqual([match.homeGoals, match.awayGoals], [home, away]);
});
