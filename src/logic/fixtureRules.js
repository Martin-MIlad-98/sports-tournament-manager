// US-06 Block invalid fixture generation - pure rules, no I/O.

export const MESSAGES = {
  tooFewTeams: 'At least 2 teams are required to generate fixtures.',
  confirmRequired: 'Fixtures already exist. Confirm to replace them with a new schedule.',
  resultsEntered: 'Fixtures cannot be generated again because results have already been entered.',
};

/**
 * Decides whether fixtures may be generated now.
 * @param {{ teamCount: number, matches: {status: string}[], confirm?: boolean }} state
 * @returns {{ ok: true, replace: boolean } | { ok: false, status: number, code: string, error: string }}
 */
export function checkGeneration({ teamCount, matches, confirm = false }) {
  if (teamCount < 2) {
    return { ok: false, status: 400, code: 'TOO_FEW_TEAMS', error: MESSAGES.tooFewTeams };
  }
  if (matches.length === 0) {
    return { ok: true, replace: false };
  }
  if (matches.some((m) => m.status === 'played')) {
    return { ok: false, status: 409, code: 'RESULTS_ENTERED', error: MESSAGES.resultsEntered };
  }
  if (confirm !== true) {
    return { ok: false, status: 409, code: 'CONFIRM_REQUIRED', error: MESSAGES.confirmRequired };
  }
  return { ok: true, replace: true };
}
