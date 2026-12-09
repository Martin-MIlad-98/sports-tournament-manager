// US-10 Correct a wrong result - API test with a real app and a temporary JSON file.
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
  tmpDir = await mkdtemp(path.join(os.tmpdir(), 'stm-correction-'));
  const dataFile = path.join(tmpDir, 'db.json');
  const db = {
    teams: [
      { id: 1, name: 'Alpha' },
      { id: 2, name: 'Bravo' },
    ],
    players: [],
    matches: [
      { id: 1, round: 1, homeTeamId: 1, awayTeamId: 2, homeGoals: 2, awayGoals: 1, status: 'played' },
      { id: 2, round: 2, homeTeamId: 2, awayTeamId: 1, homeGoals: null, awayGoals: null, status: 'scheduled' },
    ],
  };
  await writeFile(dataFile, JSON.stringify(db));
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

test('correcting a result saves the new score and the standings follow it', async () => {
  let res = await call('GET', '/api/standings');
  assert.equal(res.body.find((r) => r.name === 'Alpha').points, 3);

  res = await call('PUT', '/api/matches/1/correction', { homeGoals: 0, awayGoals: 2 });
  assert.equal(res.status, 200);
  assert.deepEqual([res.body.homeGoals, res.body.awayGoals, res.body.round], [0, 2, 1]);

  res = await call('GET', '/api/standings');
  assert.equal(res.body.find((r) => r.name === 'Alpha').points, 0);
  assert.equal(res.body.find((r) => r.name === 'Bravo').points, 3);
});

test('the corrected match stays in the same round and place', async () => {
  const res = await call('GET', '/api/fixtures');
  assert.equal(res.body.rounds[0].matches[0].id, 1);
  assert.equal(res.body.rounds[0].matches[0].homeGoals, 0);
});

test('a match with no result cannot be corrected', async () => {
  const res = await call('PUT', '/api/matches/2/correction', { homeGoals: 1, awayGoals: 0 });
  assert.equal(res.status, 409);
});

test('an unknown match returns 404 and a bad score returns 400', async () => {
  let res = await call('PUT', '/api/matches/99/correction', { homeGoals: 1, awayGoals: 0 });
  assert.equal(res.status, 404);
  res = await call('PUT', '/api/matches/1/correction', { homeGoals: -2, awayGoals: 0 });
  assert.equal(res.status, 400);
  assert.equal(res.body.error, 'Home goals cannot be negative.');
});

// US-19: the fixture list tells the Organiser page which matches were corrected.
test('the fixture list marks a corrected match and no other match', async () => {
  const res = await call('GET', '/api/fixtures');
  const matches = res.body.rounds.flatMap((r) => r.matches);
  assert.equal(matches.find((m) => m.id === 1).corrected, true);
  assert.equal(matches.find((m) => m.id === 2).corrected, false);
});
