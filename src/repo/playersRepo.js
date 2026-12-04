// Data access for players (US-02, US-03). Rules live in src/logic/players.js.
import { validateNewPlayer, validatePlayer, squadLockReason } from '../logic/players.js';
import { nextId } from '../store/ids.js';
import { AppError } from '../errors.js';

const byShirt = (a, b) => a.shirtNumber - b.shirtNumber;

function findTeam(db, teamId) {
  const team = db.teams.find((t) => t.id === teamId);
  if (!team) throw new AppError(404, 'Team not found.');
  return team;
}

function findPlayerIndex(db, playerId) {
  const index = db.players.findIndex((p) => p.id === playerId);
  if (index === -1) throw new AppError(404, 'Player not found.');
  return index;
}

function assertSquadOpen(db) {
  const reason = squadLockReason(db.matches);
  if (reason) throw new AppError(409, reason);
}

/** The team, its players ordered by shirt number, and whether squads are locked. */
export async function listPlayers(store, teamId) {
  const db = await store.read();
  const team = findTeam(db, teamId);
  const players = db.players.filter((p) => p.teamId === teamId).sort(byShirt);
  return { team, players, locked: squadLockReason(db.matches) !== null };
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

/** US-03: change a player's name and/or shirt number. Blocked once fixtures exist. */
export async function updatePlayer(store, playerId, input) {
  return store.update((db) => {
    const index = findPlayerIndex(db, playerId);
    assertSquadOpen(db);
    const current = db.players[index];
    const merged = {
      name: input?.name ?? current.name,
      shirtNumber: input?.shirtNumber ?? current.shirtNumber,
    };
    const teamPlayers = db.players.filter((p) => p.teamId === current.teamId);
    const check = validatePlayer(merged, teamPlayers, { ignoreId: current.id });
    if (!check.ok) {
      throw new AppError(check.code === 'DUPLICATE_SHIRT' ? 409 : 400, check.error);
    }
    db.players[index] = { ...current, name: check.name, shirtNumber: check.shirtNumber };
    return db.players[index];
  });
}

/** US-03: remove a player from the team. Blocked once fixtures exist. */
export async function removePlayer(store, playerId) {
  return store.update((db) => {
    const index = findPlayerIndex(db, playerId);
    assertSquadOpen(db);
    const [removed] = db.players.splice(index, 1);
    return removed;
  });
}
