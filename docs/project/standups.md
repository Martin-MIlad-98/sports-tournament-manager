# Stand-up log

At least 3 short check-ins per week (in person, WhatsApp or Discord). The Scrum Master logs each one here.

## Sprint 1

Note: no Sprint 1 stand-up log was kept during the sprint. The rows below are written afterwards from the GitHub records (merged PRs) and list only what the records show; blockers were not recorded.

| Date | Where | Who spoke | Blockers | Action |
|---|---|---|---|---|
| Wed 25 Nov | GitHub | Martin | Not recorded | Project skeleton and CI merged (PR #15, SPORT-28); everyone branches from `main` |
| Fri 27 Nov | GitHub | Kiro, Martin | Not recorded | US-05 fixtures merged (PR #16, SPORT-14), then US-08 enter a result (PR #17, SPORT-17), in the planned merge order |
| Wed 2 Dec | GitHub | Andrew, Nour, Martin | Not recorded | US-01 register a team (PR #21, SPORT-10), US-11 standings (PR #20, SPORT-20) and the Sprint 1 docs (PR #22) merged |

## Sprint 2

Each person answers: what I finished, what I do next, what blocks me.

| Date | Where | Who spoke | Blockers | Action |
|---|---|---|---|---|
| Wed 2 Dec | Not recorded | Martin, Andrew, Kiro, Nour, Omar | None | Not recorded |
| Thu 3 Dec (morning) | Not recorded | Martin, Andrew, Kiro, Nour, Omar | Render needs a credit card | Martin moves the deploy to Hugging Face Spaces |
| Thu 3 Dec (evening) | Not recorded | Martin, Andrew, Kiro, Nour, Omar | Hugging Face paused our Space (free quota); waiting on SPORT-12 and SPORT-15 | Martin published the image to GHCR (v0.1.2, green) and uses Back4app for a temporary demo; then reviews SPORT-15 and tags v0.2.0 |

### Updates per person

**Martin**

| Stand-up | Done | Next | Blockers |
|---|---|---|---|
| Wed 2 Dec | GitHub settings fixed (merge commits only, `test` required). Merged SPORT-29 DevOps (PR #23) and SPORT-18 US-09 (PR #24). | Set up the live deploy (Render). | None |
| Thu 3 Dec (morning) | Tried Render: it asks for a credit card even on the free plan. | Switch the deploy to Hugging Face Spaces (free, no card). | Render needs a card (solved by switching) |
| Thu 3 Dec (evening) | Pushed tag `v0.1.1`: the Deploy run failed because Hugging Face paused our Space (free CPU quota used up). Tested Back4app Containers (free, no card): the Docker image runs there, `/health` answers and the Home and Fixtures pages work. Merged the GHCR release workflow (PR #30). Tag `v0.1.2` ran green and the image is public in GHCR. | Review Kiro's SPORT-15; tag `v0.2.0` after SPORT-12 and SPORT-15 are merged; redeploy the Back4app demo before the review. | Free hosts are limited (Hugging Face quota, Back4app link lasts 60 minutes); the Organiser page bug waits for SPORT-15 |

**Andrew**

| Stand-up | Done | Next | Blockers |
|---|---|---|---|
| 1 (Wed 2 Dec) | Added the Sprint 2 items to the sprint in Jira. | Build SPORT-13 (US-04 View registered teams) and start the SPORT-30 docs. | None |
| 2 (Thu 3 Dec) | Merged SPORT-13 (PR #27) and the Sprint 2 docs (PR #28); moved SPORT-13 to Done. | Update the docs for the GHCR release and the Back4app demo. | None |
| 3 (Thu 3 Dec, night) | Opened PR #32 (GHCR and Back4app docs, stand-ups) and got it approved and merged. | Final Sprint 2 docs: DORA, review and retro. | Waiting on SPORT-12 and the `v0.2.0` tag |

**Kiro**

| Stand-up | Done | Next | Blockers |
|---|---|---|---|
| 1 (SPORT-15, received after the sprint was closed) | Completed SPORT-15 (US-06 Block invalid fixture generation): tests and a `checkGeneration()` rule; the API now requires confirmation before replacing fixtures and blocks regeneration after a result is entered; confirmation dialog and disabled regeneration on the Organiser page; fixed the round-list rendering with `flatMap`; added the US-06 Gherkin scenarios. All 118 automated tests passed, ESLint reported no errors; pushed to the feature branch. | Verify the Organiser page rendering fix in the running application; complete the PR review and merge; run the Gherkin scenarios if SPORT-29 is available in `main`. | No major coding blockers. Organiser fix still to be verified and PR process to be completed. |

**Nour**

| Stand-up | Done | Next | Blockers |
|---|---|---|---|
| 1 (Sprint 2 kickoff, SPORT-11) | Created branch `feature/SPORT-11-us-02-add-players`, wrote unit tests (`tests/players.test.js`), implemented player validation rules (unique shirt numbers per team) in `src/logic/players.js`, and built the players API endpoints (`playersRepo.js` and `players.js`). | Build the captain UI page (`players.html`, `players.js`, `players.css`) and add Gherkin BDD scenarios for US-02. | None |
| 2 (SPORT-11 PR and team reviews) | Completed the captain page UI and Gherkin feature/step files for SPORT-11, verified lint and tests pass, opened PR #26 for review, and reviewed/approved Andrew's PR #27 (SPORT-13) and PR #28 (SPORT-30). | Merge PR #26 once approved, then start SPORT-12 (US-03 Edit or remove a player). | Waiting on PR #26 review and approval before merging SPORT-11 and starting SPORT-12 (both touch the players files) |
| 3 (SPORT-11 PR follow-up and Sprint 2 prep) | Verified all CI checks are passing on PR #26 (SPORT-11), completed Product Owner acceptance in Jira for Sprint 1 stories (SPORT-10, SPORT-14, SPORT-17, SPORT-20), and prepared the plan and environment for SPORT-12 (US-03 Edit or remove a player). | Merge PR #26 once it receives review approval, then create branch `feature/SPORT-12-us-03-edit-player` and implement US-03. | Waiting on review and approval for PR #26 (SPORT-11) before merging and starting SPORT-12 |
| 4 (SPORT-11 and SPORT-12) | Merged SPORT-11 (PR #26) and moved it to Done. Completed SPORT-12 (US-03), opened PR #33 with CI green and no conflicts, moved it to In Review. Reviewed, approved and merged PR #32. | Merge PR #33 once it is approved and move SPORT-12 to Done; help with remaining Sprint 2 follow-ups. | Waiting on review approval for PR #33 |

**Omar**

| Stand-up | Done | Next | Blockers |
|---|---|---|---|
| 1 (SPORT-16) | Set up the laptop (Git, Node, VS Code, repo clone); `npm test` all green and `npm start` run. Built SPORT-16 (US-07 View fixtures by round) in 5 commits, tests first: `tests/rounds.test.js`, `summarizeRounds()` in `src/logic/rounds.js`, `GET /api/fixtures/rounds`, the Fixtures page (x of y played, Next up badge, progress bar, no login needed) and the Gherkin scenarios. Opened PR #25; CI `test` and `docker` passed, Kiro approved, merged into `main`. | Move SPORT-16 to Done in Jira with the PR link; be available for the Sprint 2 review and follow-up fixes. | None for SPORT-16 |

## Sprint 3

Each person answers: what I finished, what I do next, what blocks me.

Note: the rows marked "from Martin", "from Kiro", "from Omar" and "from Nour" are the stand-ups each person sent, in their own words. All other Sprint 3 rows are written from the GitHub and Jira records (PRs, reviews, CI runs) and list only what the records show. Times are Cairo time.

| Date | Where | Who spoke | Blockers | Action |
|---|---|---|---|---|
| Sun 6 Dec | GitHub and Jira | Martin, Andrew | None | Sprint 3 started; PR #35 (SPORT-31) merged, PRs for SPORT-22 and SPORT-32 opened |
| Sun 6 Dec, night | GitHub | Martin, Kiro | None | PR #38 (SPORT-23) and PR #39 (SPORT-19) merged |
| Mon 7 Dec | GitHub | Andrew, Omar, Nour, Martin | SPORT-21 merged without the standings code | PRs #36, #37, #40, #41 merged; fix #42 merged and `v0.3.0` released at 18:35 |

### Updates per person

**Martin**

Martin's own stand-up for Mon 7 Dec, as he sent it. The two rows before it come from the GitHub records.

| Stand-up | Done | Next | Blockers |
|---|---|---|---|
| 1 (Sun 6 Dec, from GitHub) | Merged PR #35 (SPORT-31, npm audit fix) and opened PR #38 (SPORT-23, head-to-head). | Finish SPORT-23. | None |
| 2 (Sun 6 Dec night, from GitHub) | PR #38 approved by Kiro and merged; approved PR #39 (SPORT-19). | Review the remaining PRs. | None |
| 3 (Mon 7 Dec, from Martin) | SPORT-31 npm audit fix (PR #35) and US-14 head-to-head (PR #38) merged. Reviewed and merged the Sprint 3 PRs. Before tagging, found that US-12 was missing its standings code and tests; Nour fixed it in PR #42. Tagged v0.3.0 (Deploy run green), redeployed Back4app and ran the 3 user feedback sessions. | Sprint 4: move the live demo to Railway (fixed URL), help with the feedback fixes and release v1.0. | None |

**Andrew**

| Stand-up | Done | Next | Blockers |
|---|---|---|---|
| 1 (Sun 6 Dec) | Opened PR #36 (SPORT-22, tie-break by goal difference and goals scored) and PR #37 (Sprint 3 plan, stand-ups, AI log, README). | Get reviews from Nour. | Waiting for review |
| 2 (Mon 7 Dec, morning) | PR #36 and PR #37 approved by Nour and merged. | Review Omar's PR #40. | None |
| 3 (Mon 7 Dec, evening) | Approved PR #40, verified the Sprint 3 DORA numbers, added the feedback record and the review and retro on branch `docs/SPORT-32-sprint-3-final`. | Open the final docs PR and close Sprint 3. | Waiting for Nour's acceptance and the Sprint 4 stories |

**Nour**

| Stand-up | Done | Next | Blockers |
|---|---|---|---|
| 1 (Sun 6 Dec) | Approved PRs #36 and #37. | US-12 points table (SPORT-21). | None |
| 2 (Mon 7 Dec, 14:00) | Opened and merged PR #41 (SPORT-21, points table and standings scenarios). | Check the standings on the live app. | The standings code was missing from #41 |
| 3 (Mon 7 Dec, evening) | Opened PR #42, approved by Martin and merged at 18:31, so the tie-break rules are wired into the standings. | Create the Sprint 4 stories from the user feedback. | None |
| 4 (from Nour, date not given) | Opened PR #42 on branch `fix/SPORT-21-wire-standings` to wire the tie-break and head-to-head rules into the standings (194 unit tests and 44 BDD scenarios passing). Logged the three user feedback sessions and the Sprint 4 stories in `docs/project/user-feedback.md`, created SPORT-33 and SPORT-34 in Sprint 4 and moved SPORT-32 to Done in Jira. | Finish updating the merged ticket statuses in Jira (including SPORT-22), verify SPORT-18 acceptance, add Given-When-Then acceptance criteria to SPORT-33 and SPORT-34, and follow up on the PR #42 review for the `v0.3.0` release. | Waiting for Martin's review of PR #42 |

**Kiro**

| Stand-up | Done | Next | Blockers |
|---|---|---|---|
| 1 (Sun 6 Dec) | Approved PR #35 and PR #38. | Finish US-10 (SPORT-19). | None |
| 2 (Sun 6 Dec, night) | Opened PR #39 (SPORT-19, correct a wrong result), approved by Martin and merged at 23:42. | Take the Sprint 4 story for the Edit button and confirmation message. | None |
| 3 (from Kiro, date not given) | Completed SPORT-19 (US-10 Correct a wrong result): correction logic, API endpoint and the Organiser Edit / Save / Cancel interface, with unit, API and Gherkin tests. All 157 automated tests, all 30 BDD scenarios and lint passed, and all 6 manual browser checks were done. Created PR #39 and assigned Omar as reviewer. | Review Martin's US-14 (SPORT-23) and SPORT-31 (`npm audit fix`); follow up on the review of PR #39. | None technical; waiting for the PR review and approval |

**Omar**

| Stand-up | Done | Next | Blockers |
|---|---|---|---|
| 1 (Sun 6 Dec, night) | Opened PR #40 (SPORT-24, US-15 upcoming and past matches). | Get the review. | Waiting for review |
| 2 (Mon 7 Dec) | PR #40 approved by Andrew and merged at 14:02. | Optional Sprint 4 story: team filter. | None |
| 3 (Mon 7 Dec, from Omar) | SPORT-24 (US-15 upcoming / played filter): wrote the tests first, then the filter rule, the `GET /api/fixtures/view` API, the All / Upcoming / Played tabs and the Gherkin. 6 commits; `npm test` (173) and `npm run bdd` (34) pass; branch pushed. | Open the PR for Andrew's review, merge after approval and move SPORT-24 to Done in Jira; then try Kiro's Edit button on the Organiser page (SPORT-19). | None |

## Sprint 4

Each person answers: what I finished, what I do next, what blocks me. Sprint 4 has only two days (Tue 8 and Wed 9 Dec),
so there are two stand-ups. Times are Cairo time.

Note: the per-person rows below were drafted from the Sprint 4 plan on the day. Martin, Nour and Omar confirmed their rows (Martin and Omar added what they finished on Wednesday). Kiro's rows were not confirmed.

| Date | Where | Who spoke | Blockers | Action |
|---|---|---|---|---|
| Tue 8 Dec | Team chat (Sprint Planning) | Martin, Andrew, Kiro, Nour, Omar | Only two days before the evaluation | Sprint goal, owners and the one-owner-per-file split agreed; Jira stories SPORT-33, SPORT-35 to SPORT-38 created |
| Wed 9 Dec, 12:00 | Team chat | Martin, Andrew, Kiro, Nour, Omar | Nour's US-20 waits for Kiro's US-19 merge | Sprint 4 started in Jira; Railway set up; Kiro and Omar open their PRs first |

### Updates per person

**Martin**

| Stand-up | Done | Next | Blockers |
|---|---|---|---|
| 1 (Tue 8 Dec) | Sprint 3 released (`v0.3.0`), feedback sessions recorded. | Set up the Railway live demo from `main` and update `deploy.md`. | None |
| 2 (Wed 9 Dec) | Railway project created from the repo (Dockerfile build, `/health`, fixed domain, Wait for CI). Released `v1.0.0` (PR #52, tag on `8426e1f`, Deploy green). UI polish PR #51 (SPORT-39). | Review Omar's US-21, then bump the version and tag `v1.0.0` after all stories are merged. | None |

**Andrew**

| Stand-up | Done | Next | Blockers |
|---|---|---|---|
| 1 (Tue 8 Dec) | Sprint 3 docs merged (PR #43); created the Sprint 4 stories in Jira. | Write the Sprint 4 plan and add US-19 to US-21 to `stories.md`. | None |
| 2 (Wed 9 Dec) | Sprint 4 plan and stories ready for review; Sprint 4 started in Jira with its goal. | Review Martin's release PR; write the review, retro and DORA after the release. | Waiting for the `v1.0.0` Deploy run for the DORA numbers |

**Nour**

| Stand-up | Done | Next | Blockers |
|---|---|---|---|
| 1 (Tue 8 Dec) | Turned the 3 feedback findings into US-19, US-20 and US-21 with acceptance criteria. | Build US-20 (phone layout of the Organiser page). | None |
| 2 (Wed 9 Dec) | Planned the phone styles in a new file, `organiser-mobile.css`. | Review Kiro's US-19, then open the US-20 PR; accept the stories on the Railway URL. | Waiting for Kiro's US-19 merge (the `<link>` line) |

**Kiro**

| Stand-up | Done | Next | Blockers |
|---|---|---|---|
| 1 (Tue 8 Dec) | Took US-19 (users 1 and 3: Edit option hard to find, confirmation too fast). | Build US-19 in my own Organiser files and `correction.js`. | None |
| 2 (Wed 9 Dec) | Planned the "Corrected" field and the 8-second confirmation. | Open the US-19 PR; review Nour's US-20. | None |

**Omar**

| Stand-up | Done | Next | Blockers |
|---|---|---|---|
| 1 (Tue 8 Dec) | Took US-21 (user 3: filter by team). | Build US-21 in my own Fixtures files. | None |
| 2 (Wed 9 Dec) | Planned the `team` value for `GET /api/fixtures/view`. US-21 Filter fixtures by team merged (PR #48, SPORT-33). Reviewed and approved the Railway PR #47. | Open the US-21 PR; review Martin's Railway PR. | None |
