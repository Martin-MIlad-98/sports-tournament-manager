# DORA metrics

The four DORA metrics show how fast and how safely the team delivers. We measure them from GitHub
(pull requests, Actions runs and tags). A deployment is one run of the **Deploy** workflow. Update this table at the end of every sprint.

| Metric | What it means | How we measure it | Sprint 1 | Sprint 2 | Sprint 3 | Sprint 4 |
|---|---|---|---|---|---|---|
| **Deployment frequency** | How often we release to the live site | Number of `v*` tags that ran the **Deploy** workflow successfully in the sprint | 0 (no deploy yet) | 2 successful deploys (`v0.1.2`, `v0.2.0`) | | |
| **Lead time for changes** | Time from the first commit of a change to it being live | For each PR in the release: first commit time → deploy finished time. Report the median | n/a | Median 13 h 26 min (11 PRs) | | |
| **Change failure rate** | Share of deploys that broke something | Deploys that needed a fix or rollback ÷ all deploys | n/a | 1 of 3 deploys (about 33%) | | |
| **Time to restore service** | How long the live site was broken before it was fixed | Time from a failed deploy / red `/health` until the next successful deploy | n/a | 3 h 03 min | | |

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
| `v0.2.0` | Fri 4 Dec | **Success** | Sprint 2 release (Deploy run finished 11:20 UTC, 13:20 Cairo). |

- Time to restore service for `v0.1.1`: the failed run finished at about 16:54 UTC (18:54 Cairo) and the green `v0.1.2` run at about 19:56 UTC (21:56 Cairo), so about **3 hours** (3 h 03 min). Times come from the GitHub Actions run data (Deploy runs).
- `v0.2.0` was released on Fri 4 Dec.
- Sprint 2 merged pull requests and lead times (first commit → finish of the first successful Deploy run that includes the change):

| PR | Change | Released in | Lead time |
|---|---|---|---|
| #23 | SPORT-29 DevOps | `v0.1.2` | 23 h 26 min |
| #24 | SPORT-18 US-09 | `v0.1.2` | 23 h 18 min |
| #25 | SPORT-16 US-07 | `v0.1.2` | 21 h 56 min |
| #26 | SPORT-11 US-02 | `v0.1.2` | 6 h 06 min |
| #27 | SPORT-13 US-04 | `v0.1.2` | 5 h 26 min |
| #28 | SPORT-30 docs | `v0.1.2` | 5 h 25 min |
| #29 | Hugging Face deploy (replaced later) | `v0.1.2` | 3 h 35 min * |
| #30 | GHCR deploy | `v0.1.2` | 0 h 21 min |
| #31 | SPORT-15 US-06 | `v0.2.0` | 14 h 48 min |
| #32 | SPORT-30 GHCR docs | `v0.2.0` | 13 h 45 min |
| #33 | SPORT-12 US-03 | `v0.2.0` | 13 h 26 min |

\* The commit timestamps of #29 are about 1 minute later than its merge time; the value uses the commit timestamp as recorded.
