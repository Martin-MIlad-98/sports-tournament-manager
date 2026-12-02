// End-to-end API test: real Express app + a temporary JSON file (never touches data/db.json).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../src/app.js';

let server;
let baseUrl;
let tmpDir;

before(async () => {
  tmpDir = await mkdtemp(path.join(os.tmpdir(), 'stm-'));
  const dataFile = path.join(tmpDir, 'db.json');
  await writeFile(dataFile, JSON.stringify({ teams: [], players: [], matches: [] }));
  const app = await createApp({ dataFile });
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await rm(tmpDir, { recursive: true, force: true });
});

async function call(method, url, body) {
  const response = await fetch(baseUrl + url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: response.status, body: await response.json() };
}

test('walking skeleton: register -> generate -> enter result -> standings', async () => {
  // US-05 needs 2 teams first
  let res = await call('POST', '/api/fixtures/generate');
  assert.equal(res.status, 400);
  assert.match(res.body.error, /At least 2 teams/);

  // US-01
  res = await call('POST', '/api/teams', { name: 'Alpha' });
  assert.equal(res.status, 201);
  res = await call('POST', '/api/teams', { name: 'Bravo' });
  assert.equal(res.status, 201);
  res = await call('POST', '/api/teams', { name: 'Charlie' });
  assert.equal(res.status, 201);

  res = await call('POST', '/api/teams', { name: '   ' });
  assert.equal(res.status, 400);
  assert.equal(res.body.error, 'Team name cannot be empty.');

  res = await call('POST', '/api/teams', { name: 'alpha' });
  assert.equal(res.status, 409);

  res = await call('GET', '/api/teams');
  assert.equal(res.body.length, 3);

  // US-05
  res = await call('POST', '/api/fixtures/generate');
  assert.equal(res.status, 201);
  assert.equal(res.body.matchCount, 3);

  res = await call('POST', '/api/fixtures/generate');
  assert.equal(res.status, 409);

  res = await call('GET', '/api/fixtures');
  assert.equal(res.body.generated, true);
  assert.equal(res.body.rounds.length, 3);
  const first = res.body.rounds[0].matches[0];
  assert.equal(first.status, 'scheduled');

  // US-08
  res = await call('PUT', `/api/matches/${first.id}/result`, { homeGoals: -1, awayGoals: 0 });
  assert.equal(res.status, 400);
  res = await call('PUT', '/api/matches/999/result', { homeGoals: 1, awayGoals: 0 });
  assert.equal(res.status, 404);
  res = await call('PUT', `/api/matches/${first.id}/result`, { homeGoals: 2, awayGoals: 1 });
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'played');
  res = await call('PUT', `/api/matches/${first.id}/result`, { homeGoals: 5, awayGoals: 5 });
  assert.equal(res.status, 409);

  // US-11
  res = await call('GET', '/api/standings');
  assert.equal(res.status, 200);
  assert.equal(res.body.length, 3);
  assert.equal(res.body[0].points, 3);
  assert.equal(res.body[0].name, first.homeTeam);
  assert.equal(res.body[0].goalDifference, 1);
});

test('unknown API route returns a JSON 404', async () => {
  const res = await call('GET', '/api/nope');
  assert.equal(res.status, 404);
  assert.equal(res.body.error, 'Not found.');
});

test('invalid JSON body returns a JSON 400', async () => {
  const response = await fetch(`${baseUrl}/api/teams`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{ not json',
  });
  assert.equal(response.status, 400);
});
