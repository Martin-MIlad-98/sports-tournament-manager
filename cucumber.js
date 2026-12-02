// Cucumber (Gherkin) settings. Run with: npm run bdd
// Each story owner adds features/us-XX-*.feature and features/steps/<name>.steps.js.
export default {
  paths: ['features/**/*.feature'],
  import: ['features/steps/**/*.js'],
  format: ['progress-bar', 'summary'],
  strict: true,
};
