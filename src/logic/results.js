// US-08 Enter a match result + US-09 Validate match results - pure rules, no I/O.

export const MAX_GOALS = 99;

/** Accepts a whole number >= 0 (number or digit string). Returns the number, or null if invalid. */
export function parseGoals(value) {
  if (typeof value === 'number') {
    return Number.isInteger(value) && value >= 0 ? value : null;
  }
  if (typeof value === 'string' && /^\d+$/.test(value.trim())) {
    return Number(value.trim());
  }
  return null;
}

/**
 * US-09: checks one score field and explains exactly what is wrong.
 * @param {unknown} value  what the organiser typed (number or text)
 * @param {string} label   "Home goals" or "Away goals"
 * @returns {{ ok: true, goals: number } | { ok: false, error: string }}
 */
export function validateGoals(value, label) {
  const text = typeof value === 'string' ? value.trim() : value;
  if (text === undefined || text === null || text === '') {
    return { ok: false, error: `${label} are required.` };
  }
  // Text must look like a plain number ("3", "-1", "2.5"); "0x10", "1e2" or "2x" are not scores.
  const looksNumeric = typeof text === 'number' || (typeof text === 'string' && /^-?\d+(\.\d+)?$/.test(text));
  const number = Number(text);
  if (!looksNumeric || !Number.isFinite(number)) {
    return { ok: false, error: `${label} must be a number.` };
  }
  if (number < 0) {
    return { ok: false, error: `${label} cannot be negative.` };
  }
  if (!Number.isInteger(number)) {
    return { ok: false, error: `${label} must be a whole number.` };
  }
  if (number > MAX_GOALS) {
    return { ok: false, error: `${label} must be ${MAX_GOALS} or fewer.` };
  }
  return { ok: true, goals: number };
}

/**
 * Applies a first result to a scheduled match.
 * Returns { ok: true, match } with status "played", or { ok: false, status, error }.
 * Order of checks: the match exists (404), it has no result yet (409), then each score (400).
 */
export function applyResult(match, homeInput, awayInput) {
  if (!match) {
    return { ok: false, status: 404, error: 'Match not found.' };
  }
  if (match.status === 'played') {
    return { ok: false, status: 409, error: 'This match already has a result.' };
  }
  const home = validateGoals(homeInput, 'Home goals');
  if (!home.ok) {
    return { ok: false, status: 400, error: home.error };
  }
  const away = validateGoals(awayInput, 'Away goals');
  if (!away.ok) {
    return { ok: false, status: 400, error: away.error };
  }
  return { ok: true, match: { ...match, homeGoals: home.goals, awayGoals: away.goals, status: 'played' } };
}
