// Step definitions for US-09 (Martin). Self-contained: own app, own temporary database.
import { Before, After, Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../../src/app.js';

Before({ tags: '@results-validation' }, async function () {
  this.resultsCheck = { dir: await mkdtemp(path.join(os.tmpdir(), 'stm-bdd-results-')), server: null, last: null };
});

After({ tags: '@results-validation' }, async function () {
  if (this.resultsCheck.server) await new Promise((resolve) => this.resultsCheck.server.close(resolve));
  await rm(this.resultsCheck.dir, { recursive: true, force: true });
});

async function call(ctx, method, url, body) {
  const response = await fetch(ctx.baseUrl + url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: response.status, body: await response.json() };
}

// Turns the text from the examples table into what a form would send: a number when it looks like one.
function asTyped(text) {
  return /^-?\d+$/.test(text) ? Number(text) : text;
}

Given('a result-entry tournament where {string} plays {string}', async function (home, away) {
  const ctx = this.resultsCheck;
  const dataFile = path.join(ctx.dir, 'db.json');
  const db = {
    teams: [
      { id: 1, name: home },
      { id: 2, name: away },
    ],
    players: [],
    matches: [{ id: 1, round: 1, homeTeamId: 1, awayTeamId: 2, homeGoals: null, awayGoals: null, status: 'scheduled' }],
  };
  await writeFile(dataFile, JSON.stringify(db));
  const app = await createApp({ dataFile });
  ctx.server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  ctx.baseUrl = `http://127.0.0.1:${ctx.server.address().port}`;
});

Given('the match already has the result {int} - {int}', async function (home, away) {
  const res = await call(this.resultsCheck, 'PUT', '/api/matches/1/result', { homeGoals: home, awayGoals: away });
  assert.equal(res.status, 200);
});

When('the organiser saves the score {string} - {string} for the match', async function (home, away) {
  this.resultsCheck.last = await call(this.resultsCheck, 'PUT', '/api/matches/1/result', {
    homeGoals: asTyped(home),
    awayGoals: asTyped(away),
  });
});

Then('the score is refused with the message {string}', function (message) {
  assert.ok(this.resultsCheck.last.status >= 400, `expected an error, got ${this.resultsCheck.last.status}`);
  assert.equal(this.resultsCheck.last.body.error, message);
});

Then('the match is still {string}', async function (status) {
  const res = await call(this.resultsCheck, 'GET', '/api/fixtures');
  assert.equal(res.body.rounds[0].matches[0].status, status);
});

Then('the standings still show {string} with {int} points', async function (team, points) {
  const res = await call(this.resultsCheck, 'GET', '/api/standings');
  assert.equal(res.body.find((row) => row.name === team).points, points);
});
