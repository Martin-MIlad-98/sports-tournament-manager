# DORA metrics

The four DORA metrics show how fast and how safely the team delivers. We measure them from GitHub
(pull requests, Actions runs and tags). A deployment is one run of the **Deploy** workflow. Update this table at the end of every sprint.

| Metric | What it means | How we measure it | Sprint 1 | Sprint 2 | Sprint 3 | Sprint 4 |
|---|---|---|---|---|---|---|
| **Deployment frequency** | How often we release to the live site | Number of `v*` tags that ran the **Deploy** workflow successfully in the sprint | 0 (no deploy yet) | 2 successful deploys (`v0.1.2`, `v0.2.0`) | 1 successful deploy (`v0.3.0`) | 1 successful release (`v1.0.0`); `main` also auto-deploys to Railway |
| **Lead time for changes** | Time from the first commit of a change to it being live | For each PR in the release: first commit time → deploy finished time. Report the median | n/a | Median 13 h 26 min (11 PRs) | Median 20 h 44 min (8 PRs) | Median 2 h 59 min (8 PRs) |
| **Change failure rate** | Share of deploys that broke something | Deploys that needed a fix or rollback ÷ all deploys | n/a | 1 of 3 deploys (about 33%) | 0 of 1 deploys (0%) | 0 of 1 deploys (0%) |
| **Time to restore service** | How long the live site was broken before it was fixed | Time from a failed deploy / red `/health` until the next successful deploy | n/a | 3 h 03 min | n/a (no failed deploy) | n/a (no failed deploy) |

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

## Sprint 3 notes

- Release target: Docker image in GHCR. The live demo is still the temporary Back4app link, so it is not used for the numbers.
- Deploys (Deploy workflow runs):

| Tag | Date | Result | Notes |
|---|---|---|---|
| `v0.3.0` | Mon 7 Dec | **Success** | Sprint 3 release, commit `c716c1f` (Deploy run finished 16:35 UTC, 18:35 Cairo, 50 s). |

- Change failure rate: no deploy failed. PR #41 (US-12) was merged without its `standings.js` and tests; this was found by checking `main` before tagging, and PR #42 fixed it before the release, so it did not reach a deploy.
- Sprint 3 merged pull requests and lead times (first commit → finish of the `v0.3.0` Deploy run):

| PR | Change | Released in | Lead time |
|---|---|---|---|
| #35 | SPORT-31 npm audit fix | `v0.3.0` | 23 h 40 min |
| #36 | SPORT-22 US-13 | `v0.3.0` | 22 h 39 min |
| #37 | SPORT-32 Sprint 3 docs | `v0.3.0` | 22 h 38 min |
| #38 | SPORT-23 US-14 | `v0.3.0` | 22 h 20 min |
| #39 | SPORT-19 US-10 | `v0.3.0` | 19 h 07 min |
| #40 | SPORT-24 US-15 | `v0.3.0` | 18 h 16 min |
| #41 | SPORT-21 US-12 | `v0.3.0` | 5 h 27 min |
| #42 | SPORT-21 fix (wire standings) | `v0.3.0` | 0 h 13 min |

Median of the 8 lead times: (19 h 07 min + 22 h 20 min) ÷ 2 = **20 h 44 min**.

## Sprint 4 notes

- Release target: Docker image in GHCR (`v1.0.0`). From Sprint 4 the live demo is Railway at
  https://sports-tournament-manager-production.up.railway.app/, which redeploys automatically after every merge to `main`
  once the CI `test` check is green. We still count a **deployment** as a green **Deploy** run of a `v*` tag, so the numbers
  stay comparable with Sprints 1 to 3. Railway deploys are listed below for information.
- Deploys (Deploy workflow runs):

| Tag | Date | Result | Notes |
|---|---|---|---|
| `v1.0.0` | Wed 9 Dec | **Success** | Sprint 4 release, commit `8426e1f` (merge of PR #52). Deploy run #5, 39 s (test 10 s, publish 23 s), finished about 16:22 UTC, 18:22 Cairo. |

- Railway deploys of `main` in Sprint 4: 9 (PR #45 twice, once more to apply the new settings, then #46 to #52) (Railway → service → Deployments). Failed Railway deploys: 0. Wait for CI is on and the health check is `/health`.
- Sprint 4 merged pull requests and lead times (first commit → finish of the `v1.0.0` Deploy run):

| PR | Change | Released in | Lead time |
|---|---|---|---|
| #45 | SPORT-32 Sprint 3 stand-ups and retro notes (first commit 11:29) | `v1.0.0` | 6 h 53 min |
| #46 | SPORT-38 Sprint 4 plan and stories (first commit 11:39) | `v1.0.0` | 6 h 43 min |
| #47 | SPORT-37 Railway setup and `deploy.md` (first commit 12:04) | `v1.0.0` | 6 h 18 min |
| #48 | SPORT-33 US-21 (first commit 14:52) | `v1.0.0` | 3 h 30 min |
| #49 | SPORT-35 US-19 (first commit 15:54) | `v1.0.0` | 2 h 28 min |
| #50 | SPORT-36 US-20 (first commit 16:45) | `v1.0.0` | 1 h 37 min |
| #51 | SPORT-39 UI polish (first commit 17:32) | `v1.0.0` | 50 min |
| #52 | SPORT-37 release `1.0.0` (first commit 18:16) | `v1.0.0` | 6 min |

Median of the 8 lead times: about 2 h 59 min (the middle two values are 2 h 28 min and 3 h 30 min). Sprint 3 was 20 h 44 min:
all Sprint 4 PRs were opened and merged on the same day (Sprint 3 action item "open PRs earlier").
Times are Cairo time, rounded to the minute. Martin's laptop clock is about 7 minutes fast, so his commit times (#47, #51, #52) are corrected by −7 min.
