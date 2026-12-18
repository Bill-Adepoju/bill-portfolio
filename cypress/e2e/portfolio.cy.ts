/**
 * The site's own suite. These five titles are the passing steps the landing page's command
 * log replays, so renaming one means updating scripts/run-json.ts too.
 */

/** The public test repos. Hard-coded on purpose: the test must not trust the site's data. */
const REPOS = ['parabank-qa', 'sauce-mobile-qa', 'stakehouse', 'stakehouse-contracts'];

/**
 * Repos whose GitHub Pages report is not published yet. Their report link may 404 (and only
 * 404); every other report link must return 200. Remove a name once its report is live.
 */
const REPORTS_PUBLISHED_LATER = ['sauce-mobile-qa'];

/** Pages that can carry a planted bug: the landing page, the inner pages and the custom 404. */
const BUG_PAGES = ['/', '/repos', '/cv', '/case-studies', '/404'];

const byTestId = (id: string) => `[data-testid="${id}"]`;

describe('portfolio.cy.ts', () => {
  it('visits the landing page', () => {
    cy.visit('/');
    cy.get(byTestId('topbar')).should('be.visible');
    cy.get(byTestId('command-log')).should('be.visible');
    cy.get('#hero').should('be.visible');
  });

  it('shows the right engineer', () => {
    cy.visit('/');
    cy.get(byTestId('pr-title')).should('contain.text', 'SDET');
  });

  it('covers fintech, iGaming and web3', () => {
    cy.visit('/');
    // The diff adds the three domains to the team config...
    cy.get(byTestId('diff'))
      .invoke('text')
      .should('match', /fintech/i)
      .and('match', /igaming/i)
      .and('match', /web3/i);
    // ...and the suites table reports each of them as passing.
    for (const domain of ['fintech', 'igaming', 'web3']) {
      cy.get(byTestId(`suite-${domain}`))
        .should('exist')
        .invoke('text')
        .should('match', /✓\s*pass/i);
    }
  });

  it('links 4 public repos', () => {
    cy.visit('/repos');
    cy.get('[data-testid^="repo-"]')
      .filter((_, el) => !/-(github|report|badge)$/.test(el.getAttribute('data-testid') ?? ''))
      .should('have.length', REPOS.length);

    for (const name of REPOS) {
      cy.get(byTestId(`repo-${name}`)).should('be.visible');

      cy.get(byTestId(`repo-${name}-github`))
        .invoke('attr', 'href')
        .then((href) => {
          expect(href, `${name} GitHub link`).to.equal(`https://github.com/Bill-Adepoju/${name}`);
          cy.request(String(href)).its('status').should('equal', 200);
        });

      cy.get(byTestId(`repo-${name}-report`))
        .first()
        .invoke('attr', 'href')
        .then((href) => {
          expect(href, `${name} report link`).to.match(/^https:\/\//);
          cy.request({ url: String(href), failOnStatusCode: false })
            .its('status')
            .then((status) => {
              if (status === 200) return;
              expect(
                REPORTS_PUBLISHED_LATER,
                `${name} report returned ${String(status)}`,
              ).to.include(name);
              expect(status, `${name} report is not published yet`).to.equal(404);
            });
        });
    }
  });

  it('bug hunt has 7 bugs', () => {
    // The shell (top bar, footer) repeats on every page, so count distinct bugs, not buttons.
    const bugs = new Set<string>();
    for (const page of BUG_PAGES) {
      cy.visit(page, { failOnStatusCode: page !== '/404' });
      cy.get('body').then(($body) => {
        $body.find('button[aria-label^="Report bug:"]').each((_, button) => {
          bugs.add(button.getAttribute('aria-label') ?? '');
        });
      });
    }
    cy.then(() => {
      expect([...bugs], 'distinct "Report bug:" buttons').to.have.length(7);
    });
  });
});
