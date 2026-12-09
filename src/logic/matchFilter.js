// US-15 View upcoming and past matches + US-21 Filter fixtures by team - pure rules, no I/O.

export const VIEWS = ['all', 'upcoming', 'played'];

/** Reads the "show" value from the page. Empty means "all". */
export function parseView(value) {
  const view = typeof value === 'string' ? value.trim().toLowerCase() : '';
  if (view === '') return { ok: true, view: 'all' };
  if (!VIEWS.includes(view)) return { ok: false, error: 'Show must be all, upcoming or played.' };
  return { ok: true, view };
}

/**
 * Keeps only the matches of one view.
 *   played:   played matches with their final score
 *   upcoming: matches not played yet, with only the two team names (no score fields)
 *   all:      everything, unchanged
 * Rounds that end up with no matches are left out.
 */
export function filterRounds(rounds, view) {
  if (view === 'all') return rounds;
  return rounds
    .map((round) => ({
      ...round,
      matches: round.matches
        .filter((m) => (view === 'played' ? m.status === 'played' : m.status !== 'played'))
        .map((m) => (view === 'played' ? m : { id: m.id, homeTeam: m.homeTeam, awayTeam: m.awayTeam, status: m.status })),
    }))
    .filter((round) => round.matches.length > 0);
}

// US-21 Filter fixtures by team

/**
 * Reads the "team" value from the page. Empty or "all" means every team (teamId null).
 * Otherwise it must be a whole number of 1 or more (the team id).
 */
export function parseTeam(value) {
  const text = typeof value === 'string' ? value.trim().toLowerCase() : '';
  if (text === '' || text === 'all') return { ok: true, teamId: null };
  if (!/^\d+$/.test(text) || Number(text) < 1) return { ok: false, error: 'Team must be a team id.' };
  return { ok: true, teamId: Number(text) };
}

/**
 * Keeps only the matches the team plays in (home or away).
 * A null team name keeps everything. Rounds that end up with no matches are left out.
 * Used before filterRounds, so the All / Upcoming / Played filter still applies on top of it.
 */
export function filterByTeam(rounds, teamName) {
  if (teamName === null) return rounds;
  return rounds
    .map((round) => ({
      ...round,
      matches: round.matches.filter((m) => m.homeTeam === teamName || m.awayTeam === teamName),
    }))
    .filter((round) => round.matches.length > 0);
}
