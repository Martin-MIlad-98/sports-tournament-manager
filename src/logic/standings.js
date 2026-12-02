// US-11 View the standings table - pure rules, no I/O.
// Sprint 1 keeps ordering simple: points, then team name.
// The full tie-break rules (goal difference, goals scored, head-to-head) arrive in Sprint 3 (US-12 to US-14).

export const POINTS = { win: 3, draw: 1, loss: 0 };

function emptyRow(team) {
  return {
    teamId: team.id,
    name: team.name,
    played: 0,
    won: 0,
    drawn: 0,
    lost: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    goalDifference: 0,
    points: 0,
  };
}

function record(row, goalsFor, goalsAgainst) {
  row.played += 1;
  row.goalsFor += goalsFor;
  row.goalsAgainst += goalsAgainst;
  if (goalsFor > goalsAgainst) {
    row.won += 1;
    row.points += POINTS.win;
  } else if (goalsFor === goalsAgainst) {
    row.drawn += 1;
    row.points += POINTS.draw;
  } else {
    row.lost += 1;
    row.points += POINTS.loss;
  }
}

/**
 * Builds the table from the saved match results (only matches with status "played" count).
 * @returns rows with played/won/drawn/lost/goalsFor/goalsAgainst/goalDifference/points + position
 */
export function calculateStandings(teams, matches) {
  const rows = new Map(teams.map((t) => [t.id, emptyRow(t)]));

  for (const match of matches) {
    if (match.status !== 'played') continue;
    const home = rows.get(match.homeTeamId);
    const away = rows.get(match.awayTeamId);
    if (!home || !away) continue;
    record(home, match.homeGoals, match.awayGoals);
    record(away, match.awayGoals, match.homeGoals);
  }

  const table = [...rows.values()];
  for (const row of table) row.goalDifference = row.goalsFor - row.goalsAgainst;
  table.sort((a, b) => b.points - a.points || a.name.localeCompare(b.name));
  return table.map((row, index) => ({ position: index + 1, ...row }));
}
