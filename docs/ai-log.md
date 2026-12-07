# AI log

How Team Mavin used AI tools in this project, and how we checked what they produced.
Rule: we never merge AI output we have not read, run and understood. Every change still goes through tests, CI and a human review.

## Tools

| Tool | Used by | Used for |
|---|---|---|
| Claude (claude.ai) | Martin, Andrew | Sprint planning help, splitting stories so each file has one owner, drafting code, tests, Gherkin and docs, explaining errors |

## Log

| Date | Sprint | Who | What we asked | What we used | How we checked it |
|---|---|---|---|---|---|
| Dec 2026 | 2 | Martin | Add Cucumber BDD, a coverage gate, Docker with `/health`, and a GHCR release workflow | `cucumber.js`, `Dockerfile`, `ci.yml`, `deploy.yml` | Ran lint, tests, coverage and BDD locally; CI `test` and `docker` jobs green; Deploy run for `v0.1.2` green |
| Dec 2026 | 2 | Martin | Find a free host without a credit card | Moved from Render (needs a card) to Hugging Face (paused on quota) to GHCR + Back4app | Tried each host ourselves; screenshots of the Deploy runs and `/health` |
| Dec 2026 | 2 | Martin | Fix the Organiser page showing `[object HTMLDivElement]` | Use `flatMap` instead of `map` | Checked the page in the browser after the fix |
| Dec 2026 | 2 | Martin | Make result validation strict | `validateGoals` with one message per problem | Added test cases; we found that `0x10` and `1e2` were accepted at first and added tests to reject them |
| Dec 2026 | 3 | Martin, Andrew | Split US-10, US-12 to US-15 so nobody edits another person's file | Separate files for tie-break (`tieBreak.js`), head-to-head (`headToHead.js`) and points (`standings.js`), and one merge order (US-12 last) | Each branch tested alone, then merged in order on a copy: lint, tests, coverage 80%+, BDD, browser check. One AI-written test expected the wrong order (it ignored goals scored); the failing run showed it and the test was fixed |

## What we learned

- AI output is a draft. Tests and reviews found real mistakes in it (the `0x10` / `1e2` bug and a wrong expected value in a test).
- Asking the AI to explain the code is as useful as asking it to write the code: every member must be able to explain what they commit.
- We do not let AI tools add themselves as co-authors in commits.

Add a new row every time someone uses an AI tool for the project. If you used an AI tool in Sprint 1, add your row above.
