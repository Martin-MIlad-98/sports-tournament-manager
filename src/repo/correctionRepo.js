// Data access for correcting a result (US-10). Rules live in src/logic/correction.js.
import { applyCorrection } from '../logic/correction.js';
import { AppError } from '../errors.js';

/** Saves a corrected score for a played match, in the same place in the list. */
export async function correctResult(store, matchId, homeGoals, awayGoals) {
  return store.update((db) => {
    const index = db.matches.findIndex((m) => m.id === matchId);
    const outcome = applyCorrection(db.matches[index], homeGoals, awayGoals);
    if (!outcome.ok) {
      throw new AppError(outcome.status, outcome.error);
    }
    db.matches[index] = outcome.match;
    return outcome.match;
  });
}
