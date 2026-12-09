// US-15 View upcoming and past matches + US-21 Filter fixtures by team (spectator view, no login).
// GET /api/fixtures/view?show=all|upcoming|played&team=<team id>
import { groupByRound } from '../logic/fixtures.js';
import { parseView, filterRounds, parseTeam, filterByTeam } from '../logic/matchFilter.js';

export default function registerMatchFilterRoutes(app, { store }) {
  app.get('/api/fixtures/view', async (req, res) => {
    const parsed = parseView(req.query.show);
    if (!parsed.ok) {
      return res.status(400).json({ error: parsed.error });
    }
    const team = parseTeam(req.query.team);
    if (!team.ok) {
      return res.status(400).json({ error: team.error });
    }
    const db = await store.read();
    const nameOf = new Map(db.teams.map((t) => [t.id, t.name]));
    if (team.teamId !== null && !nameOf.has(team.teamId)) {
      return res.status(404).json({ error: 'Team not found.' });
    }
    const rounds = groupByRound(db.matches, db.teams).map(({ round, matches, resting }) => ({
      round,
      resting: resting.map((id) => nameOf.get(id)),
      matches: matches.map((m) => ({
        id: m.id,
        homeTeam: nameOf.get(m.homeTeamId),
        awayTeam: nameOf.get(m.awayTeamId),
        homeGoals: m.homeGoals,
        awayGoals: m.awayGoals,
        status: m.status,
      })),
    }));
    // US-21: the team filter first, then the All / Upcoming / Played filter on top of it.
    const forTeam = filterByTeam(rounds, team.teamId === null ? null : nameOf.get(team.teamId));
    return res.json({
      show: parsed.view,
      team: team.teamId,
      generated: db.matches.length > 0,
      rounds: filterRounds(forTeam, parsed.view),
    });
  });
}
