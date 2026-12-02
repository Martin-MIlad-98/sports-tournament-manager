# features/

Gherkin scenarios for the user stories, run with **Cucumber** (`npm run bdd`). CI runs them on every pull request.

```
features/
  us-XX-short-name.feature      one file per story, written by the story owner
  steps/<name>.steps.js         that story's step definitions (self-contained)
```

Rules so files never clash between teammates:

- Tag every feature with a story tag and a short context tag, for example `@players @us-02`.
- In the steps file, start your own app in a `Before({ tags: '@your-tag' })` hook and keep your data on
  `this.<yourName>` (for example `this.players`). Close it in the matching `After` hook.
- Make every step sentence unique to your story (for example "the captain adds player ..."), because Cucumber
  fails when two step definitions match the same sentence.
- Run only your story while working: `npx cucumber-js --tags @us-02`
