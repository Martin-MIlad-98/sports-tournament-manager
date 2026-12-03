// SPORT-29 Health check used by Docker, CI and the Back4app health check
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, mkdir } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../src/app.js';

let tmpDir;
const servers = [];

async function start(dataFile) {
  const app = await createApp({ dataFile });
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  servers.push(server);
  return `http://127.0.0.1:${server.address().port}`;
}

before(async () => {
  tmpDir = await mkdtemp(path.join(os.tmpdir(), 'stm-health-'));
});

after(async () => {
  await Promise.all(servers.map((s) => new Promise((resolve) => s.close(resolve))));
  await rm(tmpDir, { recursive: true, force: true });
});

test('GET /health answers 200 with status ok', async () => {
  const baseUrl = await start(path.join(tmpDir, 'db.json'));
  const response = await fetch(`${baseUrl}/health`);
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.status, 'ok');
  assert.equal(typeof body.uptimeSeconds, 'number');
});

test('GET /health answers 503 when the data file cannot be read', async () => {
  const broken = path.join(tmpDir, 'is-a-folder');
  await mkdir(broken);
  const baseUrl = await start(broken);
  const response = await fetch(`${baseUrl}/health`);
  assert.equal(response.status, 503);
  assert.equal((await response.json()).status, 'error');
});
