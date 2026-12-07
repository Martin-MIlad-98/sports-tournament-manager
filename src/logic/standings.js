// US-11 View the standings table + US-12 Calculate points correctly - pure rules, no I/O.
// Order of the table: points, goal difference, goals scored (US-13, tieBreak.js), then head-to-head (US-14, headToHead.js).
import { rankOrder, isLevel } from './tieBreak.js';
import { assignPositions } from './headToHead.js';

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
 * Nothing is stored: a corrected result (US-10) changes the table the next time it is read.
 * @returns rows with played/won/drawn/lost/goalsFor/goalsAgainst/goalDifference/points
 *          + position and sharedPosition (teams still level after every rule share a rank: 1, 2, 2, 4)
 */
export function calculateStandings(teams, matches) {
  const rows = new Map(teams.map((t) => [t.id, emptyRow(t)]));
  const counted = [];

  for (const match of matches) {
    if (match.status !== 'played') continue;
    const home = rows.get(match.homeTeamId);
    const away = rows.get(match.awayTeamId);
    if (!home || !away) continue;
    record(home, match.homeGoals, match.awayGoals);
    record(away, match.awayGoals, match.homeGoals);
    counted.push(match);
  }

  const table = [...rows.values()];
  for (const row of table) row.goalDifference = row.goalsFor - row.goalsAgainst;
  return assignPositions(rankOrder(table), counted, isLevel);
}
