// Data access for matches / fixtures (US-05, US-06).
// Rules live in src/logic/fixtures.js (the generator) and src/logic/fixtureRules.js (when generating is allowed).
import { generateFixtures } from '../logic/fixtures.js';
import { checkGeneration } from '../logic/fixtureRules.js';
import { nextId } from '../store/ids.js';
import { AppError } from '../errors.js';

export async function listMatches(store) {
  const db = await store.read();
  return db.matches;
}

/**
 * Generates and saves the round-robin fixtures.
 * US-06: blocked with fewer than 2 teams; replacing existing fixtures needs { confirm: true }
 * and is blocked once any result has been entered.
 */
export async function generateAndSaveFixtures(store, { confirm = false } = {}) {
  return store.update((db) => {
    const check = checkGeneration({ teamCount: db.teams.length, matches: db.matches, confirm });
    if (!check.ok) {
      throw new AppError(check.status, check.error);
    }
    if (check.replace) {
      db.matches = [];
    }
    const rounds = generateFixtures(db.teams);
    for (const { round, matches } of rounds) {
      for (const match of matches) {
        db.matches.push({
          id: nextId(db.matches),
          round,
          homeTeamId: match.homeTeamId,
          awayTeamId: match.awayTeamId,
          homeGoals: null,
          awayGoals: null,
          status: 'scheduled',
        });
      }
    }
    return { matches: db.matches, replaced: check.replace };
  });
}
