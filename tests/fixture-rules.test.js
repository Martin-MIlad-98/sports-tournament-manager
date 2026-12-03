// US-06 Block invalid fixture generation
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../src/app.js';
import { checkGeneration, MESSAGES } from '../src/logic/fixtureRules.js';

const scheduled = { status: 'scheduled' };
const played = { status: 'played' };

describe('US-06 rules (pure function)', () => {
  test('fewer than 2 teams is blocked with 400', () => {
    for (const teamCount of [0, 1]) {
      const result = checkGeneration({ teamCount, matches: [] });
      assert.deepEqual(result, { ok: false, status: 400, code: 'TOO_FEW_TEAMS', error: MESSAGES.tooFewTeams });
    }
  });

  test('the first generation is allowed without confirmation', () => {
    assert.deepEqual(checkGeneration({ teamCount: 2, matches: [] }), { ok: true, replace: false });
  });

  test('generating again without confirmation asks for it (409)', () => {
    const result = checkGeneration({ teamCount: 4, matches: [scheduled, scheduled] });
    assert.equal(result.ok, false);
    assert.equal(result.code, 'CONFIRM_REQUIRED');
    assert.equal(result.status, 409);
  });

  test('generating again with confirmation replaces the fixtures', () => {
    assert.deepEqual(checkGeneration({ teamCount: 4, matches: [scheduled], confirm: true }), { ok: true, replace: true });
  });

  test('once any result is entered, regeneration is blocked even with confirmation', () => {
    for (const confirm of [false, true]) {
      const result = checkGeneration({ teamCount: 4, matches: [scheduled, played], confirm });
      assert.equal(result.code, 'RESULTS_ENTERED');
      assert.equal(result.error, MESSAGES.resultsEntered);
    }
  });

  test('only the boolean true counts as confirmation', () => {
    assert.equal(checkGeneration({ teamCount: 3, matches: [scheduled], confirm: 'yes' }).code, 'CONFIRM_REQUIRED');
  });
});

describe('US-06 API', () => {
  let server;
  let baseUrl;
  let tmpDir;

  before(async () => {
    tmpDir = await mkdtemp(path.join(os.tmpdir(), 'stm-fixture-rules-'));
    const dataFile = path.join(tmpDir, 'db.json');
    await writeFile(dataFile, JSON.stringify({ teams: [{ id: 1, name: 'Alpha' }], players: [], matches: [] }));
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

  test('full US-06 flow: too few teams -> generate -> confirm -> replace -> blocked after a result', async () => {
    let res = await call('POST', '/api/fixtures/generate');
    assert.equal(res.status, 400);
    assert.equal(res.body.error, MESSAGES.tooFewTeams);

    await call('POST', '/api/teams', { name: 'Bravo' });
    await call('POST', '/api/teams', { name: 'Charlie' });
    await call('POST', '/api/teams', { name: 'Delta' });

    res = await call('POST', '/api/fixtures/generate');
    assert.equal(res.status, 201);
    assert.deepEqual(res.body, { matchCount: 6, replaced: false });

    res = await call('POST', '/api/fixtures/generate');
    assert.equal(res.status, 409);
    assert.equal(res.body.error, MESSAGES.confirmRequired);

    res = await call('POST', '/api/fixtures/generate', { confirm: true });
    assert.equal(res.status, 201);
    assert.deepEqual(res.body, { matchCount: 6, replaced: true });

    res = await call('GET', '/api/fixtures');
    const ids = res.body.rounds.flatMap((r) => r.matches.map((m) => m.id));
    assert.deepEqual(ids.sort((a, b) => a - b), [1, 2, 3, 4, 5, 6], 'replaced, not appended');
    assert.equal(res.body.hasResults, false);

    res = await call('PUT', '/api/matches/1/result', { homeGoals: 1, awayGoals: 0 });
    assert.equal(res.status, 200);

    res = await call('POST', '/api/fixtures/generate', { confirm: true });
    assert.equal(res.status, 409);
    assert.equal(res.body.error, MESSAGES.resultsEntered);
    assert.equal((await call('GET', '/api/fixtures')).body.hasResults, true);
  });
});
