// US-14 Break ties by head-to-head - pure rules, no I/O.
// Runs after the table is sorted by points, goal difference and goals scored (US-13).
//   - Exactly two teams still level: the winner of their match ranks higher.
//   - Their match was a draw or not played yet, or three or more teams are level: they share the rank.
// Shared ranks skip ahead like in real league tables: 1, 2, 2, 4.

function isBetween(match, a, b) {
  return (
    (match.homeTeamId === a.teamId && match.awayTeamId === b.teamId) ||
    (match.homeTeamId === b.teamId && match.awayTeamId === a.teamId)
  );
}

/**
 * Returns the teamId that won the played match between a and b, or null (draw or not played).
 * If they somehow met more than once, the goals of all their played meetings are added up.
 */
export function headToHeadWinner(a, b, matches) {
  let goalsA = 0;
  let goalsB = 0;
  let met = false;
  for (const match of matches) {
    if (match.status !== 'played' || !isBetween(match, a, b)) continue;
    met = true;
    const aIsHome = match.homeTeamId === a.teamId;
    goalsA += aIsHome ? match.homeGoals : match.awayGoals;
    goalsB += aIsHome ? match.awayGoals : match.homeGoals;
  }
  if (!met || goalsA === goalsB) return null;
  return goalsA > goalsB ? a.teamId : b.teamId;
}

/**
 * Gives every row its position.
 * @param {object[]} sortedRows  rows already in table order (each has teamId and name)
 * @param {object[]} matches     the saved matches
 * @param {(a: object, b: object) => boolean} isLevel  true when two rows are equal on points, goal difference and goals scored
 * @returns {object[]} new rows with `position` and `sharedPosition`
 */
export function assignPositions(sortedRows, matches, isLevel) {
  const ranked = [];
  let start = 0;
  while (start < sortedRows.length) {
    // Find the group of rows that are level with the first one.
    let end = start + 1;
    while (end < sortedRows.length && isLevel(sortedRows[start], sortedRows[end])) end += 1;
    let group = sortedRows.slice(start, end);
    const position = start + 1;

    if (group.length === 1) {
      ranked.push({ ...group[0], position, sharedPosition: false });
    } else if (group.length === 2 && headToHeadWinner(group[0], group[1], matches) !== null) {
      const winnerId = headToHeadWinner(group[0], group[1], matches);
      if (group[1].teamId === winnerId) group = [group[1], group[0]];
      ranked.push({ ...group[0], position, sharedPosition: false });
      ranked.push({ ...group[1], position: position + 1, sharedPosition: false });
    } else {
      for (const row of group) ranked.push({ ...row, position, sharedPosition: true });
    }
    start = end;
  }
  return ranked;
}
