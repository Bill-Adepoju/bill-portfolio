# bill-portfolio

[![ci](https://github.com/Bill-Adepoju/bill-portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/Bill-Adepoju/bill-portfolio/actions/workflows/ci.yml)
[![site-tests](https://github.com/Bill-Adepoju/bill-portfolio/actions/workflows/site-tests.yml/badge.svg)](https://github.com/Bill-Adepoju/bill-portfolio/actions/workflows/site-tests.yml)

My QA/SDET portfolio. The site is built as a test run: a Cypress-style command log, a pull
request diff and an Allure-style report, so every section is a real QA artefact.

## What it tests

The site is tested like any product, and the landing page replays the latest green run.

| Suite             | What it checks                                                                                                                     |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `portfolio.cy.ts` | the landing page, the PR title, fintech/iGaming/web3 coverage, 4 public repos (GitHub and report links return 200), 7 bugs to find |
| `bug-hunt.cy.ts`  | reporting a bug fixes and counts it, progress survives reloads and pages, all 7 unlock the CV                                      |
| `a11y.cy.ts`      | axe WCAG 2.2 A/AA on every page at 1440 and 360 px, and reflow at 320 px with no sideways scroll                                   |
| Lighthouse CI     | performance and accessibility at 95 or above on `/`, `/repos/` and `/cv/`                                                          |
| `hire-bill.cy.ts` | expects `status === 'hired'`. Fails until it's true; allowed to fail, so it never blocks a deploy                                  |

## Run it

```sh
npm ci
npm run dev      # http://localhost:4321
npm run build    # astro check + static build to dist/

npx astro preview --port 4321 &   # the tests run against the built site
npm run test:site                 # portfolio.cy.ts
npm run test:bug-hunt
npm run test:a11y
npm run test:hire                 # fails on purpose
npm run lhci
npm run run-json                  # turn the results into src/data/run.json
```

In a VS Code terminal, run `unset ELECTRON_RUN_AS_NODE` first or Cypress won't start.

## Architecture

```mermaid
flowchart LR
  tokens[src/styles/tokens.css<br/>design tokens] --> global[global.css]
  tests[Cypress + Lighthouse<br/>on main] --> runjson[scripts/run-json.ts]
  runjson --> run
  run[src/data/run.json<br/>test run data] --> log[CommandLog]
  run --> footer[RunFooter]
  global --> base[layouts/Base.astro]
  base --> pages[src/pages/*.astro]
  log --> pages
  pages --> dist[dist/ static site] --> netlify[Netlify]
```

## CI

| Workflow     | Runs                                                                                                      | When              |
| ------------ | --------------------------------------------------------------------------------------------------------- | ----------------- |
| `ci`         | commitlint, format, lint, `astro check` + `tsc -p cypress`, build                                         | every PR and push |
| `site-tests` | build, serve, portfolio, bug hunt, a11y, hire-bill, Lighthouse; on a green `main` run, commits `run.json` | every PR and push |
| Netlify      | production deploy from `main`, previews on PRs                                                            | every PR and push |

## Reports

Site: **https://williamadepoju.netlify.app**

Test reports (mochawesome JSON, Lighthouse HTML, failure screenshots) are attached to each
[`site-tests` run](https://github.com/Bill-Adepoju/bill-portfolio/actions/workflows/site-tests.yml)
as the `site-reports` artifact.

## Design decisions

- **Astro, static output.** The site is content, so it ships HTML and CSS with no
  framework runtime. Small vanilla TypeScript islands are added only where interaction
  needs them (time-travel log, bug hunt).
- **Tokens first, and every colour is a test state.** `tokens.css` is the only place a
  colour is defined. Pass, fail, skip and flaky each have their shades; everything else is
  neutral ink and paper.
- **Self-hosted fonts.** JetBrains Mono and Bricolage Grotesque come from `@fontsource`, so
  no request leaves the site and first paint doesn't wait on a third-party stylesheet.
- **Real `data-testid`s from day one.** The selector inspector shows them, and the site's own
  Cypress suite uses them.
- **Run data as a file, written by CI.** The command log and footer read `src/data/run.json`.
  A green run on `main` regenerates it from the real Cypress results and commits it, so the
  page replays an actual run. Only green runs are recorded (`hire-bill` aside).
- **A bug hunt with real kinds of bugs.** Copy, layout, navigation, units, test hooks, time
  zones and dead links. Each bug is a button labelled "Report bug: …" that includes its
  visible text, so it works by keyboard and voice. Reporting it swaps in the fix.
- **Accessibility scans test the settled page.** The scan waits for one-off animations to
  finish, so text caught mid-fade can't fail contrast at random.
- **CSS grid for the two columns.** The rail and main sit side by side on wide screens and
  stack on narrow ones. Checked at 360, 390, 768 and 1440 px with no horizontal scroll.
- **The CV is always one plain link away** in the footer; the bug hunt only adds a playful
  unlock on top.
