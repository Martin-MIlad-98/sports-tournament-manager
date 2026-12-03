// US-01 Register a team + US-04 View registered teams
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../src/app.js';
import { validateNewTeam, normalizeTeamName } from '../src/logic/teams.js';

const existing = [{ id: 1, name: 'Engineering Eagles' }];

test('accepts a unique team name', () => {
  const result = validateNewTeam('Business Bulls', existing);
  assert.deepEqual(result, { ok: true, name: 'Business Bulls' });
});

test('rejects an empty name', () => {
  const result = validateNewTeam('', existing);
  assert.equal(result.ok, false);
  assert.equal(result.code, 'EMPTY');
});

test('rejects a name with only spaces', () => {
  assert.equal(validateNewTeam('    ', existing).code, 'EMPTY');
});

test('rejects a missing or non-string name', () => {
  assert.equal(validateNewTeam(undefined, existing).code, 'EMPTY');
  assert.equal(validateNewTeam(42, existing).code, 'EMPTY');
});

test('rejects a duplicate name, ignoring case and extra spaces', () => {
  const result = validateNewTeam('  engineering   EAGLES ', existing);
  assert.equal(result.ok, false);
  assert.equal(result.code, 'DUPLICATE');
  assert.match(result.error, /already registered/);
});

test('rejects a name that is too long', () => {
  assert.equal(validateNewTeam('x'.repeat(41), existing).code, 'TOO_LONG');
});

test('normalizeTeamName trims and collapses spaces', () => {
  assert.equal(normalizeTeamName('  A   B  '), 'A B');
});

describe('US-04 View registered teams (API)', () => {
  let server;
  let baseUrl;
  let tmpDir;
  let dataFile;

  before(async () => {
    tmpDir = await mkdtemp(path.join(os.tmpdir(), 'stm-teams-'));
    dataFile = path.join(tmpDir, 'db.json');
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

  async function get(url) {
    const response = await fetch(baseUrl + url);
    return { status: response.status, body: await response.json() };
  }

  test('the list is empty when no team is registered yet', async () => {
    assert.deepEqual((await get('/api/teams')).body, []);
  });

  test('the list shows every team with its number of players', async () => {
    await writeFile(
      dataFile,
      JSON.stringify({
        teams: [
          { id: 1, name: 'Alpha' },
          { id: 2, name: 'Bravo' },
        ],
        players: [
          { id: 1, teamId: 1, name: 'Ten', shirtNumber: 10 },
          { id: 2, teamId: 1, name: 'Two', shirtNumber: 2 },
        ],
        matches: [],
      }),
    );
    const res = await get('/api/teams');
    assert.deepEqual(
      res.body.map((t) => [t.name, t.playerCount]),
      [
        ['Alpha', 2],
        ['Bravo', 0],
      ],
    );
  });

  test('opening a team shows its players in shirt-number order', async () => {
    const res = await get('/api/teams/1');
    assert.equal(res.status, 200);
    assert.equal(res.body.name, 'Alpha');
    assert.equal(res.body.playerCount, 2);
    assert.deepEqual(res.body.players, [
      { id: 2, name: 'Two', shirtNumber: 2 },
      { id: 1, name: 'Ten', shirtNumber: 10 },
    ]);
  });

  test('a team with no players has an empty player list', async () => {
    const res = await get('/api/teams/2');
    assert.deepEqual(res.body.players, []);
  });

  test('an unknown team returns 404 with a clear message', async () => {
    for (const id of ['99', 'abc']) {
      const res = await get(`/api/teams/${id}`);
      assert.equal(res.status, 404);
      assert.equal(res.body.error, 'Team not found.');
    }
  });
});
