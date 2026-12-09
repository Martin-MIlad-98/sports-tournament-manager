// US-15 View upcoming and past matches - API test with a real app and a temporary JSON file.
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
  tmpDir = await mkdtemp(path.join(os.tmpdir(), 'stm-filter-'));
  const dataFile = path.join(tmpDir, 'db.json');
  const db = {
    teams: [
      { id: 1, name: 'Alpha' },
      { id: 2, name: 'Bravo' },
      { id: 3, name: 'Charlie' },
    ],
    players: [],
    matches: [
      { id: 1, round: 1, homeTeamId: 1, awayTeamId: 2, homeGoals: 2, awayGoals: 1, status: 'played' },
      { id: 2, round: 2, homeTeamId: 3, awayTeamId: 1, homeGoals: null, awayGoals: null, status: 'scheduled' },
      { id: 3, round: 3, homeTeamId: 2, awayTeamId: 3, homeGoals: null, awayGoals: null, status: 'scheduled' },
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

async function get(url) {
  const response = await fetch(baseUrl + url);
  return { status: response.status, body: await response.json() };
}

test('show=played returns only played matches with the score', async () => {
  const res = await get('/api/fixtures/view?show=played');
  assert.equal(res.status, 200);
  assert.equal(res.body.show, 'played');
  assert.deepEqual(res.body.rounds.map((r) => r.round), [1]);
  assert.equal(res.body.rounds[0].matches[0].homeGoals, 2);
  assert.deepEqual(res.body.rounds[0].resting, ['Charlie']);
});

test('show=upcoming returns only the team names of matches not played yet', async () => {
  const res = await get('/api/fixtures/view?show=upcoming');
  assert.deepEqual(res.body.rounds.map((r) => r.round), [2, 3]);
  assert.deepEqual(Object.keys(res.body.rounds[0].matches[0]).sort(), ['awayTeam', 'homeTeam', 'id', 'status']);
});

test('no show value means all matches', async () => {
  const res = await get('/api/fixtures/view');
  assert.equal(res.body.show, 'all');
  assert.equal(res.body.generated, true);
  assert.equal(res.body.rounds.length, 3);
});

test('an unknown show value returns 400', async () => {
  const res = await get('/api/fixtures/view?show=finished');
  assert.equal(res.status, 400);
  assert.equal(res.body.error, 'Show must be all, upcoming or played.');
});

// US-21 Filter fixtures by team
const ids = (res) => res.body.rounds.flatMap((r) => r.matches.map((m) => m.id));

test('team=<id> returns only that team\'s matches', async () => {
  const res = await get('/api/fixtures/view?team=1');
  assert.equal(res.status, 200);
  assert.equal(res.body.team, 1);
  assert.deepEqual(ids(res), [1, 2]);
});

test('the team filter still applies with show=played and show=upcoming', async () => {
  assert.deepEqual(ids(await get('/api/fixtures/view?show=played&team=3')), []);
  assert.deepEqual(ids(await get('/api/fixtures/view?show=upcoming&team=3')), [2, 3]);
  assert.deepEqual(ids(await get('/api/fixtures/view?show=played&team=2')), [1]);
});

test('an empty team or team=all shows every match again', async () => {
  assert.deepEqual(ids(await get('/api/fixtures/view?team=')), [1, 2, 3]);
  const res = await get('/api/fixtures/view?team=all');
  assert.equal(res.body.team, null);
  assert.deepEqual(ids(res), [1, 2, 3]);
});

test('an unknown team returns 404 and a bad team value returns 400', async () => {
  let res = await get('/api/fixtures/view?team=99');
  assert.equal(res.status, 404);
  assert.equal(res.body.error, 'Team not found.');
  res = await get('/api/fixtures/view?team=abc');
  assert.equal(res.status, 400);
  assert.equal(res.body.error, 'Team must be a team id.');
});
