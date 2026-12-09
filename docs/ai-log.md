# AI log

How Team Mavin used AI tools in this project, and how we checked what they produced.
Rule: we never merge AI output we have not read, run and understood. Every change still goes through tests, CI and a human review.

## Tools

| Tool | Used by | Used for |
|---|---|---|
| Claude (claude.ai) | Martin, Andrew, Nour, Omar | Sprint planning help, splitting stories so each file has one owner, drafting code, tests, Gherkin and docs, explaining errors |
| ChatGPT | Kiro | Understanding the US-19 requirements, building and testing it step by step, troubleshooting errors |

## Log

| Date | Sprint | Who | What we asked | What we used | How we checked it |
|---|---|---|---|---|---|
| Dec 2026 | 2 | Martin | Add Cucumber BDD, a coverage gate, Docker with `/health`, and a GHCR release workflow | `cucumber.js`, `Dockerfile`, `ci.yml`, `deploy.yml` | Ran lint, tests, coverage and BDD locally; CI `test` and `docker` jobs green; Deploy run for `v0.1.2` green |
| Dec 2026 | 2 | Martin | Find a free host without a credit card | Moved from Render (needs a card) to Hugging Face (paused on quota) to GHCR + Back4app | Tried each host ourselves; screenshots of the Deploy runs and `/health` |
| Dec 2026 | 2 | Martin | Fix the Organiser page showing `[object HTMLDivElement]` | Use `flatMap` instead of `map` | Checked the page in the browser after the fix |
| Dec 2026 | 2 | Martin | Make result validation strict | `validateGoals` with one message per problem | Added test cases; we found that `0x10` and `1e2` were accepted at first and added tests to reject them |
| Dec 2026 | 3 | Martin, Andrew | Split US-10, US-12 to US-15 so nobody edits another person's file | Separate files for tie-break (`tieBreak.js`), head-to-head (`headToHead.js`) and points (`standings.js`), and one merge order (US-12 last) | Each branch tested alone, then merged in order on a copy: lint, tests, coverage 80%+, BDD, browser check. One AI-written test expected the wrong order (it ignored goals scored); the failing run showed it and the test was fixed |
| Dec 2026 | 4 | Martin, Andrew | Plan Sprint 4 from the 3 feedback findings so each story stays in its owner's files, and draft the code, tests, Gherkin and docs | US-19 in Kiro's files plus a `corrected` field, US-20 as a new CSS file with Kiro adding the `<link>` line, US-21 as a `team` value on Omar's filter API; Sprint 4 docs drafts | Every branch replayed on a copy of `main`: lint, 226 tests, coverage 99.2%, 54 Gherkin scenarios. Browser check of the Organiser and Fixtures pages on a laptop and at 375 × 667 (no sideways scrolling, buttons 48 px). Each owner read and ran their own files before the PR |
| Dec 2026 | 4 | Martin | Set up Railway for the live demo | Dashboard settings (Dockerfile, `/health`, Wait for CI), no `railway.json` | Checked Railway's docs: `railway.json` is deprecated, so we did not add it. Checked `<url>/health` and the pages after the first deploy |
| Dec 2026 | 4 | Martin | Redesign the look of the app so it has its own identity (matchday scoreboard style) without changing behaviour | New shared `style.css` (colours, condensed sports font, scoreboard scores, league table) and a home page with numbered steps; fonts served from the app | Before / after screenshots of all 7 pages on a laptop and at 375 px; lint, 226 tests and 54 Gherkin scenarios still pass; only Martin's own files changed; reviewed in the PR and checked on Railway |
| Dec 2026 | 4 | Kiro | Understand the SPORT-35 requirements, build the correction feature step by step, write and understand the tests, troubleshoot errors (ChatGPT) | US-19 code and tests in Kiro's own files | Ran the tests, lint, coverage and BDD scenarios himself, then checked in the browser: editing results, the 8-second confirmation, the Corrected label and the updated standings |
| Dec 2026 | 4 | Nour | Help structuring and verifying the mobile score-entry layout and tests for SPORT-36, checking PR and Jira readiness, and the PO acceptance steps on Railway | US-20 layout and tests (PR #50) | Reviewed the code changes and PR #50, tested the Organiser page on a phone (layout and score entry) and checked the live deployment on Railway |
| Dec 2026 | 4 | Omar | Guidance on the workflow and on understanding errors while working on US-21 (Claude) | US-21 in Omar's own files (PR #48) | Ran lint, tests (214 pass) and the BDD scenarios (51 pass) himself, checked the Team dropdown and the All / Upcoming / Played tabs in the browser; PR reviewed by Martin and CI green before merge |

## What we learned

- AI output is a draft. Tests and reviews found real mistakes in it (the `0x10` / `1e2` bug and a wrong expected value in a test).
- Asking the AI to explain the code is as useful as asking it to write the code: every member must be able to explain what they commit.
- We do not let AI tools add themselves as co-authors in commits.
- AI answers can be out of date: in Sprint 4 the suggested `railway.json` file turned out to be deprecated, which we found by reading the host's own docs.

Add a new row every time someone uses an AI tool for the project. If you used an AI tool in Sprint 1, add your row above.
