/**
 * axe-core is injected straight into the page (no cypress-axe wrapper), so the a11y checks
 * run against whatever version of axe-core is pinned in package.json.
 */
import type { AxeResults, ElementContext, RunOptions } from 'axe-core';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Cypress {
    interface Chainable {
      /** Runs axe-core on the page (or a part of it) and fails on any WCAG 2.2 A/AA violation. */
      checkA11y(context?: ElementContext): Chainable<void>;
    }
  }
}

const WCAG_AA: RunOptions = {
  // axe-core has no separate wcag22a tag; the WCAG 2.2 A rules it can automate sit under wcag2a.
  runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
};

Cypress.Commands.add('checkA11y', (context?: ElementContext) => {
  // Scan the settled page: mid-fade text (the diff's slide-in) would fail contrast for a
  // frame. Looping animations, like the live dot's pulse, never finish, so they are skipped.
  cy.document({ log: false }).then((doc) =>
    cy.wrap(
      Promise.all(
        doc
          .getAnimations()
          .filter((a) => a.effect?.getTiming().iterations !== Infinity)
          .map((a) => a.finished.catch(() => undefined)),
      ),
      { log: false, timeout: 10_000 },
    ),
  );
  cy.readFile('node_modules/axe-core/axe.min.js', { log: false })
    .then((source: string) => {
      cy.window({ log: false }).then((win) => {
        const w = win as Cypress.AUTWindow & {
          axe?: { run: (c: unknown, o: RunOptions) => Promise<AxeResults> };
        };
        if (!w.axe) w.eval(source);
        return cy.wrap(w.axe?.run(context ?? win.document, WCAG_AA), { log: false });
      });
    })
    .then((results) => {
      const violations = (results as AxeResults).violations;
      for (const v of violations) {
        Cypress.log({
          name: 'a11y',
          message: `${v.id} (${String(v.impact)}): ${v.help} → ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
        });
      }
      // A string, not an array, so the failure message names every rule and element.
      const summary = violations
        .map(
          (v) =>
            `${v.id} (${String(v.impact)}): ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
        )
        .join(' | ');
      expect(summary, 'WCAG 2.2 A/AA violations').to.equal('');
    });
});
