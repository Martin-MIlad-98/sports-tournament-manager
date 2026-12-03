// US-02 Add players to a team + US-03 Edit or remove a player - pure rules, no I/O.

export const MAX_PLAYER_NAME_LENGTH = 40;
export const MIN_SHIRT_NUMBER = 1;
export const MAX_SHIRT_NUMBER = 99;
export const SQUAD_LOCKED_MESSAGE = 'Squads are locked because the fixtures have been generated.';

/** Trim and collapse repeated spaces. Non-strings become an empty string. */
export function normalizePlayerName(name) {
  return typeof name === 'string' ? name.trim().replace(/\s+/g, ' ') : '';
}

/** Accepts a whole number 1-99 (number or digit string). Returns the number, or null if invalid. */
export function parseShirtNumber(value) {
  let number = null;
  if (typeof value === 'number' && Number.isInteger(value)) number = value;
  if (typeof value === 'string' && /^\d+$/.test(value.trim())) number = Number(value.trim());
  if (number === null || number < MIN_SHIRT_NUMBER || number > MAX_SHIRT_NUMBER) return null;
  return number;
}

/**
 * Checks a player's name and shirt number against the other players in the same team.
 * `ignoreId` is the player being edited, so it does not clash with its own shirt number.
 * Returns { ok: true, name, shirtNumber } or { ok: false, code, error }.
 */
export function validatePlayer(input, teamPlayers, { ignoreId = null } = {}) {
  const name = normalizePlayerName(input?.name);
  if (name === '') {
    return { ok: false, code: 'EMPTY_NAME', error: 'Player name cannot be empty.' };
  }
  if (name.length > MAX_PLAYER_NAME_LENGTH) {
    return {
      ok: false,
      code: 'NAME_TOO_LONG',
      error: `Player name must be ${MAX_PLAYER_NAME_LENGTH} characters or fewer.`,
    };
  }
  const shirtNumber = parseShirtNumber(input?.shirtNumber);
  if (shirtNumber === null) {
    return {
      ok: false,
      code: 'BAD_SHIRT',
      error: `Shirt number must be a whole number from ${MIN_SHIRT_NUMBER} to ${MAX_SHIRT_NUMBER}.`,
    };
  }
  if (teamPlayers.some((p) => p.id !== ignoreId && p.shirtNumber === shirtNumber)) {
    return {
      ok: false,
      code: 'DUPLICATE_SHIRT',
      error: `Shirt number ${shirtNumber} is already used in this team.`,
    };
  }
  return { ok: true, name, shirtNumber };
}

/** US-02: a brand-new player. */
export function validateNewPlayer(input, teamPlayers) {
  return validatePlayer(input, teamPlayers);
}

/** US-03: squads can be changed only while no fixtures exist. Returns null or the reason. */
export function squadLockReason(matches) {
  return matches.length > 0 ? SQUAD_LOCKED_MESSAGE : null;
}
