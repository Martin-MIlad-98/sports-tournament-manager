// Step definitions for US-06 (Kiro). Self-contained: own app, own temporary database.
import { Before, After, Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../../src/app.js';

Before({ tags: '@fixture-rules' }, async function () {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'stm-bdd-fixtures-'));
  const dataFile = path.join(dir, 'db.json');
  await writeFile(dataFile, JSON.stringify({ teams: [], players: [], matches: [] }));
  const app = await createApp({ dataFile });
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  this.fixtureRules = {
    dir,
    server,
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

After({ tags: '@fixture-rules' }, async function () {
  await new Promise((resolve) => this.fixtureRules.server.close(resolve));
  await rm(this.fixtureRules.dir, { recursive: true, force: true });
});

Given('the tournament has {int} registered team(s) for scheduling', async function (count) {
  for (let i = 1; i <= count; i += 1) {
    const res = await this.fixtureRules.call('POST', '/api/teams', { name: `Scheduling Team ${i}` });
    assert.equal(res.status, 201);
  }
});

Given('the fixtures were generated once', async function () {
  const res = await this.fixtureRules.call('POST', '/api/fixtures/generate');
  assert.equal(res.status, 201);
});

Given('{word} results have been entered before regenerating', async function (amount) {
  if (amount === 'no') return;
  const res = await this.fixtureRules.call('PUT', '/api/matches/1/result', { homeGoals: 2, awayGoals: 2 });
  assert.equal(res.status, 200);
});

When('the organiser asks to generate the fixtures', async function () {
  this.fixtureRules.last = await this.fixtureRules.call('POST', '/api/fixtures/generate');
});

When('the organiser asks to generate the fixtures without confirming', async function () {
  this.fixtureRules.last = await this.fixtureRules.call('POST', '/api/fixtures/generate');
});

When('the organiser asks to generate the fixtures and confirms', async function () {
  this.fixtureRules.last = await this.fixtureRules.call('POST', '/api/fixtures/generate', { confirm: true });
});

Then('generation is refused with status {int} and the message {string}', function (status, message) {
  assert.equal(this.fixtureRules.last.status, status);
  assert.equal(this.fixtureRules.last.body.error, message);
});

Then('the generation outcome is {string}', function (outcome) {
  const { status, body } = this.fixtureRules.last;
  if (outcome.startsWith('replaced with')) {
    assert.equal(status, 201, body.error);
    assert.equal(body.replaced, true);
    assert.equal(`replaced with ${body.matchCount} matches`, outcome);
  } else {
    assert.equal(status, 409);
    assert.equal(body.error, outcome);
  }
});
