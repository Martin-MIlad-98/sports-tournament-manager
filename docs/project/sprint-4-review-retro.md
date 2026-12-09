# Sprint 4 review and retrospective

**Date:** Wed 9 Dec 2026 · **Attendees:** Martin, Andrew, Kiro, Nour, Omar

## Sprint review

Sprint goal: Fix the top user-feedback findings, move the live demo to a fixed Railway URL, and release v1.0.

The review was held on the live Railway URL (https://sports-tournament-manager-production.up.railway.app/), and US-20 was also checked on a phone. The "Accepted by PO?" column is Nour's answer as Product Owner.

| Jira key | Item | Points | PR | Demo done by | Accepted by PO? |
|---|---|---|---|---|---|
| SPORT-35 | US-19 Make correcting a result easy to find | 2 | #49 | Kiro | Yes |
| SPORT-36 | US-20 Enter scores easily on a phone | 2 | #50 | Nour | Yes |
| SPORT-33 | US-21 Filter fixtures by team | 2 | #48 | Omar | Yes |
| SPORT-37 | Live demo on Railway and release `v1.0.0` | - | #47, #52 | Martin | Yes |
| SPORT-38 | Sprint 4 docs | - | #46 and this PR | Andrew | Plan and stories (#46) reviewed and approved by Nour; this final docs PR is reviewed by Martin |
| SPORT-39 | UI polish: matchday scoreboard look (added during the sprint with the PO's agreement) | - | #51 | Martin | Yes |

**Velocity:** planned 6 points, 6 points merged into `main` and accepted (US-19, US-20, US-21 at 2 points each). Velocity over the project (Jira): 13, 15, 16, 6 (Sprint 1 planned 13 points because of setup work; Sprint 4 was a two-day sprint).
**Feedback findings delivered:** 3 of 3 (US-19, US-20, US-21); see [user-feedback.md](user-feedback.md).
**Quality on `main`:** lint clean, 226 tests, coverage 99.2%, 54 Gherkin scenarios, `npm audit` 0 vulnerabilities. CI `test` green on every merge, each with one approval.
**Release:** `v1.0.0` tagged on commit `8426e1f` (merge of PR #52). Deploy run #5 green in 39 s, finished about 18:22 Cairo. Image `ghcr.io/martin-milad-98/sports-tournament-manager:v1.0.0` (also `latest`). See [dora.md](dora.md).
**Live demo:** Railway deploys `main` automatically after CI is green (9 deploys of `main` on Wed 9 Dec, 0 failed); `/health` returned `ok` at 20:30 Cairo.

## Retrospective

| What went well | What did not go well | What we will try next |
|---|---|---|
| All 3 feedback findings became stories and were delivered in a two-day sprint | Tuesday was used only for planning, so all the coding and reviews happened on Wednesday | Start coding on the first day of a sprint, even if it is short |
| The one-owner-per-file split worked again: no merge conflicts, and the planned merge order (US-19 before US-20) was followed | Railway's `railway.json` config file is deprecated, which we only found while setting it up | Read the host's current docs before adding config files (same lesson as the free-host limits in Sprint 2) |
| The live demo now has a fixed URL that updates itself from `main`, so no redeploy is needed before a review | The Railway trial ends after 30 days, so the URL is not permanent | Keep GHCR as the permanent release and say clearly that the live URL is a trial |
| Each story was accepted on the live URL and on a phone, not only on a laptop | The live Railway URL and the Jira statuses were checked close to the review time instead of earlier in the day (Nour) | Verify the deployment link, PR merges and Jira statuses before the review window (Nour) |
| Martin: the live demo moved to Railway with a fixed URL that deploys `main` after CI is green, so no more 60-minute Back4app links; all Sprint 4 PRs (#46 to #52) were opened and merged on the same day and `v1.0.0` deployed green in 39 s | Martin: Tuesday was planning only, so all coding, reviews and the release were squeezed into Wednesday; the planned `railway.json` turned out to be deprecated | Martin: start coding on day 1, read the host's current docs before adding config, and check `main` after every merge, not only before the release tag |
| Kiro: all three acceptance criteria of US-19 done test-first (unit, API and Gherkin), in six focused commits, all tests passing with 99.20% line coverage | Kiro: a temporary Windows EPERM file-locking error during the BDD run needed a re-run | Kiro: run the full test suite more often during implementation; keep small, test-first commits |
| Omar: test-first with small commits (tests, rule, API tests, API, Gherkin, page) made US-21 easy to check; Martin reviewed #48 quickly, and the review of the Railway PR (#47) was short because it changed only `deploy.md` | Omar: started US-21 later than planned because of a setup problem on the new laptop | Omar: prepare and check the working environment before the working slot starts |
| Nour: all Sprint 4 PRs were reviewed and merged cleanly, and the PO acceptance on Railway went smoothly | | |

## Sprint 3 action items: did we do them?

| Action item (from Sprint 3) | Owner | Done? | What changed |
|---|---|---|---|
| Reviewers check that a PR has all its planned commits; when a test fails, fix the code, not the test | All | Yes | Each guide listed the exact commits and files; reviewers compared the PR with the file list |
| Deliver at least 2 of the 3 user-feedback findings | Nour, Kiro, Omar | Yes | 3 of 3 delivered: US-19, US-20, US-21 |
| Open PRs earlier in the sprint to cut the lead time | All | Yes | All 8 PRs were opened and merged on the same day; median lead time fell from 20 h 44 min (Sprint 3) to about 2 h 59 min; see [dora.md](dora.md) |
| Send the stand-up on the day | All | Partly | The Sprint 4 stand-up rows were drafted from the plan on the day; Martin, Nour and Omar confirmed theirs, Kiro's are not confirmed (see [standups.md](standups.md)) |
| Start manual browser testing earlier, during development | Story owners | Yes | Kiro and Omar checked their pages in the browser before opening the PR; Nour checked US-20 on a phone |
| Move the Jira ticket to Done as soon as its PR is merged | PR author | Yes | SPORT-33, SPORT-35, SPORT-36, SPORT-37 and SPORT-39 were moved to Done with their PR links on Wed 9 Dec |

## Action items (Sprint 4 retro)

These are for any work after v1.0 (and lessons for the next project):

| # | Action item | Owner | How we will know it is done |
|---|---|---|---|
| 1 | Start coding on day 1 of every sprint; no sprint day is planning-only | Andrew (SM) | The first PR is opened on day 1 |
| 2 | Before adding a host config file, check the host's current docs and changelog | Martin | Note in `deploy.md` with the date checked |
| 3 | Add a volume or a real database if the app is used with real data after the course | Martin | Data survives a redeploy |
| 4 | Collect a second round of user feedback on the phone layout and the team filter | Nour (PO) | 3 more rows in `user-feedback.md` |
| 5 | Keep the Railway trial counter in mind; move the demo or stop it before the trial ends | Martin | Checked before 6 Jan 2027 |
