# Sprint 3 review and retrospective

**Date:** Mon 7 Dec 2026 (written from GitHub and Jira records) · **Attendees:** Martin, Andrew, Kiro, Nour, Omar

Note: the "Accepted by PO?" column is Nour's answer as Product Owner. The retro rows marked Martin, Kiro and Omar are their own words. The other retro rows are based on the GitHub and Jira records (merged PRs, green CI, the user sessions) and were not collected in a meeting.

## Sprint review

Sprint goal: Finish the MVP: organisers can correct a wrong result, the standings use the official points and every tie-break rule (goal difference, goals scored, head-to-head), and spectators can filter played and upcoming matches. Release `v0.3.0` and get feedback from 3 real users.

| Jira key | Item | Points | PR | Demo done by | Accepted by PO? |
|---|---|---|---|---|---|
| SPORT-19 | US-10 Correct a wrong result | 3 | #39 | Kiro | Not yet: the ticket was still To Do in Jira when Nour checked. PR #39 merged with CI green, so the ticket was moved to Done on Wed 9 Dec |
| SPORT-21 | US-12 Calculate points correctly | 3 | #41, #42 | Nour | Yes. Nour tested the standings locally after #42: ties rank by goal difference, goals scored and head-to-head, and teams show 1= before any match |
| SPORT-22 | US-13 Break ties by goal difference and goals scored | 3 | #36 | Andrew | Yes |
| SPORT-23 | US-14 Break ties by head-to-head | 5 | #38 | Martin | Yes |
| SPORT-24 | US-15 View upcoming and past matches | 2 | #40 | Omar | Not yet: the ticket was still To Do in Jira when Nour checked. PR #40 merged with CI green, so the ticket was moved to Done on Wed 9 Dec |
| SPORT-31 | Update dev dependencies (`npm audit fix`) | - | #35 | Martin | Yes |
| SPORT-32 | Sprint 3 docs | - | #37 and this PR | Andrew | Yes |

**Velocity:** planned 16 points, 16 points merged into `main` (all 5 stories). At the review the PO accepted 11 points (SPORT-21, SPORT-22, SPORT-23); SPORT-19 and SPORT-24 (5 points) were merged but still To Do in Jira, so their status had not been updated. SPORT-21 needed a second PR (#42) on release day.
**Quality on `main`:** the CI `test` check was green on all 8 merges of the sprint, each with one approval.
**Release:** Docker image for `v0.3.0` in GHCR. Deploy run green on commit c716c1f, finished 16:35 UTC (18:35 Cairo), 50 s. See [dora.md](dora.md).
**Live demo:** Back4app redeployed for the user sessions on Mon 7 Dec (time not recorded).
**User feedback:** 3 users tested the app, average score 4.0 / 5; see [user-feedback.md](user-feedback.md).

## Retrospective

| What went well | What did not go well | What we will try next sprint |
|---|---|---|
| Martin: the "one owner per file" split worked, 8 PRs merged with no conflicts | Martin: US-12 was missing its standings code and tests before the tag (fixed in #42) | Martin: reviewers check that a PR has all its planned commits before approving |
| Martin: the tests caught the missing US-12 code before it reached the live site | | Martin: when a test fails, fix the code, not the test |
| All 5 stories and the dependency fix were merged in 2 days, each with one approval and green CI | PR #41 was merged without `standings.js` and its tests, so #42 had to fix it on release day | Before asking for a review, compare the files in the PR with the story's file list and run `npm test` |
| `v0.3.0` was released and the Deploy run was green in 50 s | Most PRs waited about 19 to 24 hours from first commit to release (median 20 h 44 min) | Open PRs earlier in the sprint so review and release do not all happen on the last day |
| 3 real users tested the app (average 4.0 / 5) and gave 3 findings | Individual stand-ups and retro notes were not all collected during the sprint | Everyone sends the stand-up (Done, Next, Blockers) on the day |
| Kiro: breaking the feature into small steps helped me understand the logic, API and frontend integration; automated and manual tests confirmed the correction feature works | Kiro: manual browser testing was left until the end of the implementation | Kiro: start manual browser testing earlier and make it part of development |
| Omar: working test-first with small, focused commits (tests, logic, API, API tests, UI, Gherkin) made every step easy to verify; SPORT-24 had no dependencies, so there was no waiting | Omar: setting up on a new laptop took extra time: "Extract All" creates a nested folder (which broke the `$pkg` path) and npm commands run outside the repo root failed | Omar: the setup guide reminds everyone to run all commands from the repo root and shows the exact nested folder path |
| | Jira statuses of SPORT-19 and SPORT-24 were not updated after their PRs merged, so the PO could not accept them at the review | Move the Jira ticket to Done as soon as its PR is merged |

## Sprint 2 action items: did we do them?

| Action item (from Sprint 2) | Owner | Done? | What changed |
|---|---|---|---|
| Check a host's card and quota rules before choosing it | Martin | Not recorded | Back4app was used for the demo |
| SPORT-31: `npm audit fix` and re-run the tests | Martin | Yes | PR #35 merged, CI green |
| One approval before every merge ("Do not allow bypassing" on `main`) | Martin | Yes | All 8 PRs of Sprint 3 (#35 to #42) had one approval before the merge |
| Redeploy the Back4app demo 20 minutes before each review | Martin | Not recorded | Demo was redeployed for the user sessions |

**Action items for Sprint 4** (owner for each):
1. Reviewers check that a PR has all its planned commits before approving, and when a test fails we fix the code, not the test (all). Also check the PR against the story's file list and run `npm test` before requesting a review (every PR author).
2. Deliver at least 2 of the 3 user-feedback findings: Edit button and confirmation message, score entry on the phone, team filter if time allows (Nour creates the stories; Kiro and Omar build them).
3. Open PRs earlier in the sprint to cut the lead time (everyone).
4. Send the stand-up on the day (everyone).
5. Start manual browser testing earlier, during development (every story owner).
6. Update the setup guide: run all commands from the repo root and show the exact nested folder path after "Extract All" (Andrew).
7. Move the Jira ticket to Done as soon as its PR is merged (PR author).
