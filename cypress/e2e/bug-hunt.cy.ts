/**
 * The bug hunt as a visitor plays it: report each planted bug, watch it get fixed and
 * counted, and unlock the CV once all 7 are found. Progress is kept across pages.
 */
const report = (label: string) => cy.get(`button[aria-label^="Report bug: ${label}"]`);
const count = () => cy.get('[data-bug-count]');
const toast = () => cy.get('[data-bug-toast]');

describe('bug-hunt.cy.ts', () => {
  it('fixes a reported bug, counts it and keeps it fixed on reload', () => {
    cy.visit('/');
    count().should('have.text', '0');
    cy.get('[data-testid="diff"]').contains('Cypres').should('be.visible');

    report("'Cypres'").click();

    report("'Cypres'").should('not.be.visible');
    cy.get('[data-testid="diff"] .bug-fixed').should('be.visible').and('have.text', 'Cypress');
    count().should('have.text', '1');
    toast().should('contain.text', 'bug 1/7');

    cy.reload();
    cy.get('[data-testid="diff"] .bug-fixed').should('be.visible').and('have.text', 'Cypress');
    count().should('have.text', '1');
  });

  it('a fix can reveal a working link', () => {
    cy.visit('/repos');
    report("'case studies'").click();
    cy.get('[data-testid="nav-case-studies"]')
      .should('be.visible')
      .and('have.attr', 'href', '/case-studies');
  });

  it('the dead cv.report link is reported on the 404 and then fixed at its source', () => {
    cy.visit('/case-studies');
    cy.get('main a[data-bug-link]').should('have.attr', 'href', '/cv.report');

    cy.visit('/cv.report', { failOnStatusCode: false });
    cy.contains('h1', 'test not found');
    report('the cv.report link').click();
    cy.contains('a', 'the CV is at /cv').should('have.attr', 'href', '/cv');

    cy.visit('/case-studies');
    cy.get('main a[data-bug-link]').should('have.attr', 'href', '/cv');
  });

  it('finding all 7 unlocks the CV download', () => {
    cy.visit('/');
    for (const label of [
      "'Cypres'",
      "'case studies'",
      'the header run time',
      'the last-run time',
      'the open PR state',
      'the stakehouse report link',
    ]) {
      report(label).click();
    }
    count().should('have.text', '6');
    toast().should('not.contain', 'download');

    cy.visit('/404', { failOnStatusCode: false });
    report('the cv.report link').click();

    count().should('have.text', '7');
    toast()
      .should('contain.text', '7/7 bugs found')
      .find('a')
      .should('have.attr', 'href', '/William_Adepoju_CV.pdf')
      .and('have.attr', 'download');
    cy.get('[data-testid="footer-cv"]').should('have.attr', 'href', '/cv');
  });

  it('the wrong selector tag is right once reported', () => {
    cy.visit('/');
    cy.get('[data-testid="pr-state"]').trigger('pointerover');
    cy.get('[data-testid="selector-tag"]').should('have.text', '[data-testid=pr-status]');

    report('the open PR state').click();

    cy.get('[data-testid="pr-state"]').should('have.length', 1).trigger('pointerover');
    cy.get('[data-testid="selector-tag"]').should('have.text', '[data-testid=pr-state]');
  });
});
