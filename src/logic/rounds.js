// US-07 View fixtures by round - pure rules, no I/O.

/**
 * Summarises each round for the spectator page.
 * @param {{round: number, matches: {status: string}[]}[]} rounds  rounds in order (from groupByRound)
 * @returns {{round: number, total: number, played: number, status: 'played'|'in-progress'|'upcoming', isNext: boolean}[]}
 *   status: every match played -> "played", some played -> "in-progress", none -> "upcoming".
 *   isNext: true only for the first round that is not fully played.
 */
export function summarizeRounds(rounds) {
  let nextFound = false;
  return rounds.map(({ round, matches }) => {
    const total = matches.length;
    const played = matches.filter((m) => m.status === 'played').length;
    let status = 'upcoming';
    if (total > 0 && played === total) status = 'played';
    else if (played > 0) status = 'in-progress';

    const isNext = !nextFound && status !== 'played';
    if (isNext) nextFound = true;
    return { round, total, played, status, isNext };
  });
}

/** Short label for a round header, e.g. "1 of 2 played". */
export function roundLabel({ played, total }) {
  return `${played} of ${total} played`;
}
