// US-13 Break ties by goal difference and goals scored - pure rules, no I/O.
// Order of the rules: points, then goal difference, then goals scored.
// Teams still level after these three are settled by head-to-head (US-14, src/logic/headToHead.js).

/**
 * Compares two standings rows for sorting (like Array.prototype.sort expects).
 * @param {{points: number, goalDifference: number, goalsFor: number}} a
 * @param {{points: number, goalDifference: number, goalsFor: number}} b
 * @returns {number} negative if a ranks higher, positive if b ranks higher, 0 if they are level
 */
export function compareStandings(a, b) {
  return b.points - a.points || b.goalDifference - a.goalDifference || b.goalsFor - a.goalsFor;
}

/** True when points, goal difference and goals scored are all equal. */
export function isLevel(a, b) {
  return compareStandings(a, b) === 0;
}

/**
 * Returns a new array sorted by the tie-break rules.
 * Teams that are completely level are listed in name order, so the table is always stable.
 */
export function rankOrder(rows) {
  return [...rows].sort((a, b) => compareStandings(a, b) || a.name.localeCompare(b.name));
}
