// Data access for players (US-02). Rules live in src/logic/players.js.
import { validateNewPlayer } from '../logic/players.js';
import { nextId } from '../store/ids.js';
import { AppError } from '../errors.js';

const byShirt = (a, b) => a.shirtNumber - b.shirtNumber;

function findTeam(db, teamId) {
  const team = db.teams.find((t) => t.id === teamId);
  if (!team) throw new AppError(404, 'Team not found.');
  return team;
}

/** The team and its players, ordered by shirt number. */
export async function listPlayers(store, teamId) {
  const db = await store.read();
  const team = findTeam(db, teamId);
  const players = db.players.filter((p) => p.teamId === teamId).sort(byShirt);
  return { team, players };
}

/** Validates and saves a new player. Throws AppError(400/404/409) with a clear message. */
export async function addPlayer(store, teamId, input) {
  return store.update((db) => {
    findTeam(db, teamId);
    const teamPlayers = db.players.filter((p) => p.teamId === teamId);
    const check = validateNewPlayer(input, teamPlayers);
    if (!check.ok) {
      throw new AppError(check.code === 'DUPLICATE_SHIRT' ? 409 : 400, check.error);
    }
    const player = { id: nextId(db.players), teamId, name: check.name, shirtNumber: check.shirtNumber };
    db.players.push(player);
    return player;
  });
}
