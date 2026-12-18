import { mkdirSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { defineConfig } from 'cypress';

const siteUrl = process.env.SITE_URL ?? 'http://localhost:4321';
const reportDir = 'reports/raw/site';

export default defineConfig({
  e2e: {
    baseUrl: siteUrl,
    specPattern: 'cypress/e2e/**/*.cy.ts',
    supportFile: 'cypress/support/e2e.ts',
    setupNodeEvents(on, config) {
      // Mochawesome keeps only the final attempt of a retried test. Record every attempt too,
      // so a test that passed on retry shows up as flaky instead of a clean pass.
      on('after:spec', (spec, results) => {
        const tests = results.tests.map((test) => ({
          title: test.title.at(-1) ?? '',
          attempts: test.attempts.map((attempt) => attempt.state),
        }));
        mkdirSync(reportDir, { recursive: true });
        writeFileSync(
          join(reportDir, `${basename(spec.name).replace(/\..+$/, '')}.attempts.json`),
          `${JSON.stringify({ spec: spec.relative, tests }, null, 2)}\n`,
        );
      });
      return config;
    },
  },
  // One retry in CI for network flake only (the repo links hit GitHub); a test that needs it
  // is reported as flaky, not passed.
  retries: { runMode: 1, openMode: 0 },
  defaultCommandTimeout: 8_000,
  viewportWidth: 1440,
  viewportHeight: 1000,
  video: false,
  screenshotOnRunFailure: true,
  screenshotsFolder: 'reports/raw/screenshots',
  reporter: 'mochawesome',
  reporterOptions: {
    reportDir,
    // One JSON file per spec (portfolio.json, a11y.json, hire-bill.json), replaced on each run.
    reportFilename: '[name]',
    timestamp: false,
    overwrite: true,
    html: false,
    json: true,
    code: false,
  },
});
