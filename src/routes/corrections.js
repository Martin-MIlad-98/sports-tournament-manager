// US-10 Correct a wrong result
import { correctResult } from '../repo/correctionRepo.js';

export default function registerCorrectionRoutes(app, { store }) {
  // Body: { "homeGoals": 1, "awayGoals": 1 }. Only a match that already has a result can be corrected.
  app.put('/api/matches/:id/correction', async (req, res) => {
    const { homeGoals, awayGoals } = req.body ?? {};
    const match = await correctResult(store, Number(req.params.id), homeGoals, awayGoals);
    res.json(match);
  });
}
