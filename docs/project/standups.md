# Stand-up log

At least 3 short check-ins per week (in person, WhatsApp or Discord). The Scrum Master logs each one here.

## Sprint 1

| Date | Where | Who spoke | Blockers | Action |
|---|---|---|---|---|
| | | | | |
| | | | | |
| | | | | |

## Sprint 2

Each person answers: what I finished, what I do next, what blocks me.

| Date | Where | Who spoke | Blockers | Action |
|---|---|---|---|---|
| Wed 2 Dec | | Martin, Andrew, Kiro, Nour, Omar | None | |
| Thu 3 Dec (morning) | | Martin, Andrew, Kiro, Nour, Omar | Render needs a credit card | Martin moves the deploy to Hugging Face Spaces |
| Thu 3 Dec (evening) | | Martin, Andrew, Kiro, Nour, Omar | Hugging Face paused our Space (free quota); waiting on SPORT-12 and SPORT-15 | Martin published the image to GHCR (v0.1.2, green) and uses Back4app for a temporary demo; then reviews SPORT-15 and tags v0.2.0 |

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
