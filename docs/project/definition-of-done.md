# Definition of Done (team agreement)

A story is **Done** only when all of these are true:

1. The code is in a pull request that **another team member reviewed and approved**.
2. Unit tests for the story's rules exist and pass (`npm test`), ideally written **before** the code (TDD).
3. The linter is clean (`npm run lint`).
4. **CI is green** on the pull request and on `main` after the merge.
5. Every acceptance criterion in `stories.md` is met and checked by hand in the browser.
6. Errors show a clear message to the user (no raw stack traces, no silent failures).
7. The README is updated if a command, page or API changed.
8. The **Product Owner accepted** the story at the Sprint Review.
9. The Jira ticket is moved to Done with the PR link.
