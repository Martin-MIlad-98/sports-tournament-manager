// US-02 Add players to a team
import { listPlayers, addPlayer } from '../repo/playersRepo.js';

export default function registerPlayerRoutes(app, { store }) {
  app.get('/api/teams/:teamId/players', async (req, res) => {
    res.json(await listPlayers(store, Number(req.params.teamId)));
  });

  app.post('/api/teams/:teamId/players', async (req, res) => {
    const player = await addPlayer(store, Number(req.params.teamId), req.body ?? {});
    res.status(201).json(player);
  });
}
