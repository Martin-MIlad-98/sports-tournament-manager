// US-11 View the standings table
import { calculateStandings } from '../logic/standings.js';

export default function registerStandingsRoutes(app, { store }) {
  app.get('/api/standings', async (_req, res) => {
    const db = await store.read();
    // Standings are always computed from the saved match results, never stored.
    res.json(calculateStandings(db.teams, db.matches));
  });
}
