// Data access for teams (US-01). Rules live in src/logic/teams.js.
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
