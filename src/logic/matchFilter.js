// US-15 View upcoming and past matches - pure rules, no I/O.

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
