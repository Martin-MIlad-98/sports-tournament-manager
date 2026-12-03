# DORA metrics

The four DORA metrics show how fast and how safely the team delivers. We measure them from GitHub
(pull requests, Actions runs and tags) and from Render (deploys). Update this table at the end of every sprint.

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

- First release planned: `v0.2.0` at the end of Sprint 2.
- Sprint 2 merged pull requests: _list them here with their lead time_.
