// US-01 Register a team - pure rules, no I/O.

export const MAX_TEAM_NAME_LENGTH = 40;

/** Trim and collapse repeated spaces. Non-strings become an empty string. */
export function normalizeTeamName(name) {
  return typeof name === 'string' ? name.trim().replace(/\s+/g, ' ') : '';
}

/**
 * Checks a new team name against the existing teams.
 * Returns { ok: true, name } or { ok: false, code, error }.
 */
export function validateNewTeam(name, existingTeams) {
  const clean = normalizeTeamName(name);
  if (clean === '') {
    return { ok: false, code: 'EMPTY', error: 'Team name cannot be empty.' };
  }
  if (clean.length > MAX_TEAM_NAME_LENGTH) {
    return {
      ok: false,
      code: 'TOO_LONG',
      error: `Team name must be ${MAX_TEAM_NAME_LENGTH} characters or fewer.`,
    };
  }
  const isDuplicate = existingTeams.some((t) => t.name.toLowerCase() === clean.toLowerCase());
  if (isDuplicate) {
    return { ok: false, code: 'DUPLICATE', error: `A team named "${clean}" is already registered.` };
  }
  return { ok: true, name: clean };
}
