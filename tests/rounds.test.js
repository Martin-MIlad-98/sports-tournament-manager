// US-07 View fixtures by round
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../src/app.js';
import { summarizeRounds, roundLabel } from '../src/logic/rounds.js';

const S = { status: 'scheduled' };
const P = { status: 'played' };

describe('US-07 rules (pure functions)', () => {
  test('counts played and total matches per round', () => {
    const [first] = summarizeRounds([{ round: 1, matches: [P, S] }]);
    assert.equal(first.total, 2);
    assert.equal(first.played, 1);
  });

  test('labels each round as played, in progress or upcoming', () => {
    const result = summarizeRounds([
      { round: 1, matches: [P, P] },
      { round: 2, matches: [P, S] },
      { round: 3, matches: [S, S] },
    ]);
    assert.deepEqual(result.map((r) => r.status), ['played', 'in-progress', 'upcoming']);
  });

  test('only the first round that is not finished is marked as next', () => {
    const result = summarizeRounds([
      { round: 1, matches: [P] },
      { round: 2, matches: [S] },
      { round: 3, matches: [S] },
    ]);
    assert.deepEqual(result.map((r) => r.isNext), [false, true, false]);
  });

  test('no round is next when every match is played', () => {
    const result = summarizeRounds([{ round: 1, matches: [P] }, { round: 2, matches: [P] }]);
    assert.ok(result.every((r) => !r.isNext));
  });

  test('no fixtures gives an empty summary', () => {
    assert.deepEqual(summarizeRounds([]), []);
  });

  test('roundLabel reads "x of y played"', () => {
    assert.equal(roundLabel({ played: 1, total: 2 }), '1 of 2 played');
  });
});

describe('US-07 API', () => {
  let server;
  let baseUrl;
  let tmpDir;

  before(async () => {
    tmpDir = await mkdtemp(path.join(os.tmpdir(), 'stm-rounds-'));
    const dataFile = path.join(tmpDir, 'db.json');
    const teams = ['Alpha', 'Bravo', 'Charlie', 'Delta'].map((name, i) => ({ id: i + 1, name }));
    await writeFile(dataFile, JSON.stringify({ teams, players: [], matches: [] }));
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

  test('before fixtures exist the summary is empty', async () => {
    const res = await call('GET', '/api/fixtures/rounds');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, { totalMatches: 0, playedMatches: 0, rounds: [] });
  });

  test('rounds are numbered in order with their progress', async () => {
    await call('POST', '/api/fixtures/generate');
    const fixtures = await call('GET', '/api/fixtures');
    const firstMatch = fixtures.body.rounds[0].matches[0];
    await call('PUT', `/api/matches/${firstMatch.id}/result`, { homeGoals: 1, awayGoals: 1 });

    const res = await call('GET', '/api/fixtures/rounds');
    assert.equal(res.body.totalMatches, 6);
    assert.equal(res.body.playedMatches, 1);
    assert.deepEqual(res.body.rounds.map((r) => r.round), [1, 2, 3]);
    assert.deepEqual(res.body.rounds[0], { round: 1, total: 2, played: 1, status: 'in-progress', isNext: true, label: '1 of 2 played' });
    assert.equal(res.body.rounds[1].status, 'upcoming');
  });

  test('the fixtures page and its data need no login', async () => {
    const page = await fetch(`${baseUrl}/fixtures.html`);
    assert.equal(page.status, 200);
    assert.match(await page.text(), /No login needed/);
    assert.equal((await fetch(`${baseUrl}/css/fixtures.css`)).status, 200);
    assert.equal((await call('GET', '/api/fixtures')).status, 200);
  });
});
