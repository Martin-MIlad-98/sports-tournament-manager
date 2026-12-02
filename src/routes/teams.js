// US-01 Register a team
import { listTeams, addTeam } from '../repo/teamsRepo.js';

export default function registerTeamRoutes(app, { store }) {
  app.get('/api/teams', async (_req, res) => {
    res.json(await listTeams(store));
  });

  app.post('/api/teams', async (req, res) => {
    const team = await addTeam(store, req.body?.name);
    res.status(201).json(team);
  });
}
