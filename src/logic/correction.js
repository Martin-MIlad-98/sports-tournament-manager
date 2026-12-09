// US-10 Correct a wrong result + US-19 mark a corrected match - pure rules, no I/O.
// The score checks are the same as for a first result (US-09), so they are imported, not copied.
import { validateGoals } from './results.js';

/**
 * Replaces the score of a match that already has a result.
 * Order of checks: the match exists (404), it has a result (409), each score (400), the score really changes (400).
 * The match keeps its id, round and teams, so it stays in the same place in the fixture list.
 * Standings are computed from the saved results, so they change automatically after a correction.
 * US-19: the saved match gets corrected: true, so the pages can show a "Corrected" label.
 * @returns {{ ok: true, match: object } | { ok: false, status: number, error: string }}
 */
export function applyCorrection(match, homeInput, awayInput) {
  if (!match) {
    return { ok: false, status: 404, error: 'Match not found.' };
  }
  if (match.status !== 'played') {
    return { ok: false, status: 409, error: 'This match has no result yet. Enter the result first.' };
  }
  const home = validateGoals(homeInput, 'Home goals');
  if (!home.ok) {
    return { ok: false, status: 400, error: home.error };
  }
  const away = validateGoals(awayInput, 'Away goals');
  if (!away.ok) {
    return { ok: false, status: 400, error: away.error };
  }
  if (home.goals === match.homeGoals && away.goals === match.awayGoals) {
    return { ok: false, status: 400, error: 'The new score is the same as the saved score.' };
  }
  return { ok: true, match: { ...match, homeGoals: home.goals, awayGoals: away.goals, corrected: true } };
}
