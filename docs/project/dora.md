# DORA metrics

The four DORA metrics show how fast and how safely the team delivers. We measure them from GitHub
(pull requests, Actions runs and tags). A deployment is one run of the **Deploy** workflow. Update this table at the end of every sprint.

| Metric | What it means | How we measure it | Sprint 1 | Sprint 2 | Sprint 3 | Sprint 4 |
|---|---|---|---|---|---|---|
| **Deployment frequency** | How often we release to the live site | Number of `v*` tags that ran the **Deploy** workflow successfully in the sprint | 0 (no deploy yet) | | | |
| **Lead time for changes** | Time from the first commit of a change to it being live | For each PR in the release: first commit time → deploy finished time. Report the median | n/a | | | |
| **Change failure rate** | Share of deploys that broke something | Deploys that needed a fix or rollback ÷ all deploys | n/a | | | |
| **Time to restore service** | How long the live site was broken before it was fixed | Time from a failed deploy / red `/health` until the next successful deploy | n/a | | | |

## Where to find the numbers

- **Deploys:** GitHub → **Actions** → workflow **Deploy** → each successful run is one deployment (the tag name is shown).
  GitHub also lists them under **Environments → production**.
- **Lead time:** open the PR → **Commits** tab for the first commit time; the Deploy run shows when it finished.
- **Failures:** a Deploy run that failed, a red `/health`, or a hotfix PR right after a release.
- **Restore:** the time between that failure and the next green Deploy run.

## Sprint 2 notes

- Release target: Docker image in GHCR. The live site is a temporary Back4app demo, so it is not used for the numbers.
- Deploys so far (Deploy workflow runs):

| Tag | Date | Result | Notes |
|---|---|---|---|
| `v0.1.1` | Thu 3 Dec | **Failed** | Hugging Face paused our Space (free CPU quota used up). Counts as a failed deployment. |
| `v0.1.2` | Thu 3 Dec | **Success** | First GHCR release: the Docker image was published to GHCR (Deploy run finished 19:56 UTC). |

- Time to restore service for `v0.1.1`: the failed run finished at about 16:54 UTC (18:54 Cairo) and the green `v0.1.2` run at about 19:56 UTC (21:56 Cairo), so about **3 hours** (3 h 03 min). Times come from the GitHub Actions run data (Deploy runs).
- First release planned: `v0.2.0` at the end of Sprint 2.
- Sprint 2 merged pull requests: _list them here with their lead time_.
