// US-01 Register a team
import { test } from 'node:test';
import assert from 'node:assert/strict';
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
