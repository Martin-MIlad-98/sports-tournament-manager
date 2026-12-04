// US-02 Add players to a team + US-03 Edit or remove a player
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../src/app.js';
import {
  validateNewPlayer,
  validatePlayer,
  parseShirtNumber,
  normalizePlayerName,
  squadLockReason,
  SQUAD_LOCKED_MESSAGE,
} from '../src/logic/players.js';

const squad = [{ id: 1, teamId: 1, name: 'Test Player A', shirtNumber: 7 }];

describe('US-02 rules (pure functions)', () => {
  test('accepts a new player with a free shirt number', () => {
    assert.deepEqual(validateNewPlayer({ name: 'Test Player B', shirtNumber: 10 }, squad), {
      ok: true,
      name: 'Test Player B',
      shirtNumber: 10,
    });
  });

  test('accepts a shirt number typed as text in a form', () => {
    assert.equal(validateNewPlayer({ name: 'B', shirtNumber: ' 9 ' }, squad).shirtNumber, 9);
  });

  test('rejects a shirt number already used in the same team', () => {
    const result = validateNewPlayer({ name: 'Test Player B', shirtNumber: 7 }, squad);
    assert.equal(result.ok, false);
    assert.equal(result.code, 'DUPLICATE_SHIRT');
    assert.equal(result.error, 'Shirt number 7 is already used in this team.');
  });

  test('rejects an empty or missing name', () => {
    assert.equal(validateNewPlayer({ name: '   ', shirtNumber: 3 }, squad).code, 'EMPTY_NAME');
    assert.equal(validateNewPlayer({ shirtNumber: 3 }, squad).code, 'EMPTY_NAME');
    assert.equal(validateNewPlayer(undefined, squad).code, 'EMPTY_NAME');
  });

  test('rejects a name that is too long', () => {
    assert.equal(validateNewPlayer({ name: 'x'.repeat(41), shirtNumber: 3 }, squad).code, 'NAME_TOO_LONG');
  });

  test('rejects shirt numbers outside 1-99, decimals and text', () => {
    for (const bad of [0, 100, -4, 2.5, 'abc', '', null, undefined]) {
      assert.equal(validateNewPlayer({ name: 'B', shirtNumber: bad }, squad).code, 'BAD_SHIRT', String(bad));
    }
  });

  test('parseShirtNumber and normalizePlayerName helpers', () => {
    assert.equal(parseShirtNumber(1), 1);
    assert.equal(parseShirtNumber('99'), 99);
    assert.equal(parseShirtNumber(99.5), null);
    assert.equal(normalizePlayerName('  Mo   Salah '), 'Mo Salah');
    assert.equal(normalizePlayerName(12), '');
  });
});

describe('US-02 API', () => {
  let server;
  let baseUrl;
  let tmpDir;

  before(async () => {
    tmpDir = await mkdtemp(path.join(os.tmpdir(), 'stm-players-'));
    const dataFile = path.join(tmpDir, 'db.json');
    const db = {
      teams: [
        { id: 1, name: 'Alpha' },
        { id: 2, name: 'Bravo' },
      ],
      players: [],
      matches: [],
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

  test('adds a player and shows it in the team player list', async () => {
    let res = await call('POST', '/api/teams/1/players', { name: 'Test Player A', shirtNumber: 7 });
    assert.equal(res.status, 201);
    assert.deepEqual(res.body, { id: 1, teamId: 1, name: 'Test Player A', shirtNumber: 7 });

    res = await call('GET', '/api/teams/1/players');
    assert.equal(res.status, 200);
    assert.equal(res.body.team.name, 'Alpha');
    assert.deepEqual(res.body.players.map((p) => p.shirtNumber), [7]);
  });

  test('the same shirt number in the same team is rejected with 409', async () => {
    const res = await call('POST', '/api/teams/1/players', { name: 'Someone Else', shirtNumber: 7 });
    assert.equal(res.status, 409);
    assert.match(res.body.error, /already used/);
  });

  test('the same shirt number in another team is allowed', async () => {
    const res = await call('POST', '/api/teams/2/players', { name: 'Bravo Seven', shirtNumber: 7 });
    assert.equal(res.status, 201);
  });

  test('invalid input is rejected with 400', async () => {
    const res = await call('POST', '/api/teams/1/players', { name: '', shirtNumber: 5 });
    assert.equal(res.status, 400);
    assert.equal(res.body.error, 'Player name cannot be empty.');
  });

  test('an unknown team returns 404', async () => {
    assert.equal((await call('GET', '/api/teams/99/players')).status, 404);
    assert.equal((await call('POST', '/api/teams/99/players', { name: 'X', shirtNumber: 1 })).status, 404);
  });

  test('players are listed in shirt-number order', async () => {
    await call('POST', '/api/teams/1/players', { name: 'Keeper', shirtNumber: 1 });
    const res = await call('GET', '/api/teams/1/players');
    assert.deepEqual(res.body.players.map((p) => p.shirtNumber), [1, 7]);
  });
});

describe('US-03 rules (pure functions)', () => {
  const team = [
    { id: 1, teamId: 1, name: 'Test Player A', shirtNumber: 7 },
    { id: 2, teamId: 1, name: 'Test Player B', shirtNumber: 10 },
  ];

  test('an edited player may keep its own shirt number', () => {
    const result = validatePlayer({ name: 'Renamed', shirtNumber: 7 }, team, { ignoreId: 1 });
    assert.deepEqual(result, { ok: true, name: 'Renamed', shirtNumber: 7 });
  });

  test("an edited player cannot take a teammate's shirt number", () => {
    assert.equal(validatePlayer({ name: 'A', shirtNumber: 10 }, team, { ignoreId: 1 }).code, 'DUPLICATE_SHIRT');
  });

  test('squads are open with no fixtures and locked once fixtures exist', () => {
    assert.equal(squadLockReason([]), null);
    assert.equal(squadLockReason([{ id: 1, status: 'scheduled' }]), SQUAD_LOCKED_MESSAGE);
  });
});

describe('US-03 API', () => {
  let server;
  let baseUrl;
  let tmpDir;
  let dataFile;

  const seed = () => ({
    teams: [
      { id: 1, name: 'Alpha' },
      { id: 2, name: 'Bravo' },
    ],
    players: [
      { id: 1, teamId: 1, name: 'Test Player A', shirtNumber: 7 },
      { id: 2, teamId: 1, name: 'Test Player B', shirtNumber: 10 },
    ],
    matches: [],
  });

  before(async () => {
    tmpDir = await mkdtemp(path.join(os.tmpdir(), 'stm-players-edit-'));
    dataFile = path.join(tmpDir, 'db.json');
    await writeFile(dataFile, JSON.stringify(seed()));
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

  test("changes a player's name and shirt number", async () => {
    const res = await call('PUT', '/api/players/1', { name: 'Test Player Z', shirtNumber: 9 });
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, { id: 1, teamId: 1, name: 'Test Player Z', shirtNumber: 9 });
  });

  test('changing only the name keeps the shirt number', async () => {
    const res = await call('PUT', '/api/players/1', { name: 'Only Name' });
    assert.equal(res.body.shirtNumber, 9);
  });

  test("taking a teammate's shirt number is rejected with 409", async () => {
    const res = await call('PUT', '/api/players/1', { shirtNumber: 10 });
    assert.equal(res.status, 409);
  });

  test('an invalid edit is rejected with 400', async () => {
    assert.equal((await call('PUT', '/api/players/1', { name: '  ' })).status, 400);
  });

  test('removes a player from the team', async () => {
    const res = await call('DELETE', '/api/players/2');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, { removed: 2 });
    const list = await call('GET', '/api/teams/1/players');
    assert.deepEqual(list.body.players.map((p) => p.id), [1]);
    assert.equal(list.body.locked, false);
  });

  test('an unknown player returns 404', async () => {
    assert.equal((await call('PUT', '/api/players/99', { name: 'X' })).status, 404);
    assert.equal((await call('DELETE', '/api/players/99')).status, 404);
  });

  test('edits and removals are blocked with 409 once fixtures are generated', async () => {
    assert.equal((await call('POST', '/api/fixtures/generate')).status, 201);

    let res = await call('PUT', '/api/players/1', { name: 'Too Late' });
    assert.equal(res.status, 409);
    assert.equal(res.body.error, SQUAD_LOCKED_MESSAGE);

    res = await call('DELETE', '/api/players/1');
    assert.equal(res.status, 409);

    const list = await call('GET', '/api/teams/1/players');
    assert.equal(list.body.locked, true);
    assert.equal(list.body.players[0].name, 'Only Name');
  });
});
