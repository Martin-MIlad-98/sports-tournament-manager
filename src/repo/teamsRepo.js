// Data access for teams (US-01, US-04). Rules live in src/logic/teams.js.
import { validateNewTeam } from '../logic/teams.js';
import { nextId } from '../store/ids.js';
import { AppError } from '../errors.js';

/** All teams, each with its number of players. */
export async function listTeams(store) {
  const db = await store.read();
  return db.teams.map((team) => ({
    ...team,
    playerCount: db.players.filter((p) => p.teamId === team.id).length,
  }));
}

/** US-04: one team with its players, ordered by shirt number. Throws AppError(404) if it does not exist. */
export async function getTeamDetails(store, teamId) {
  const db = await store.read();
  const team = db.teams.find((t) => t.id === teamId);
  if (!team) {
    throw new AppError(404, 'Team not found.');
  }
  const players = db.players
    .filter((p) => p.teamId === teamId)
    .sort((a, b) => a.shirtNumber - b.shirtNumber)
    .map(({ id, name, shirtNumber }) => ({ id, name, shirtNumber }));
  return { ...team, playerCount: players.length, players };
}

/** Validates and saves a new team. Throws AppError(400/409) with a clear message. */
export async function addTeam(store, name) {
  return store.update((db) => {
    const check = validateNewTeam(name, db.teams);
    if (!check.ok) {
      throw new AppError(check.code === 'DUPLICATE' ? 409 : 400, check.error);
    }
    const team = { id: nextId(db.teams), name: check.name };
    db.teams.push(team);
    return team;
  });
}
