/** axe-core WCAG 2.2 A/AA scan of every page, at desktop and phone width. */
const PAGES = ['/', '/repos', '/cv', '/case-studies', '/404'];

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 1000 },
  { name: 'phone', width: 360, height: 780 },
] as const;

describe('a11y.cy.ts', () => {
  for (const viewport of VIEWPORTS) {
    for (const page of PAGES) {
      it(`${page} has no WCAG 2.2 A/AA violations (${viewport.name})`, () => {
        cy.viewport(viewport.width, viewport.height);
        // /404 is served with a 404 status by design.
        cy.visit(page, { failOnStatusCode: page !== '/404' });
        cy.get('main').should('exist');
        cy.checkA11y();
      });
    }
  }
});
