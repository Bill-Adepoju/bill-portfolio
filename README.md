# bill-portfolio

[![ci](https://github.com/Bill-Adepoju/bill-portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/Bill-Adepoju/bill-portfolio/actions/workflows/ci.yml)

My QA/SDET portfolio. The site is built as a test run: a Cypress-style command log, a pull
request diff and an Allure-style report, so every section is a real QA artefact.

## What it tests

Work in progress. The site gets its own Cypress suite: it checks the landing page,
the four public repos (each link must return 200) and the 7-bug hunt, and runs axe and
Lighthouse CI. Its results feed the command log on the landing page.

## Run it

```sh
npm ci
npm run dev      # http://localhost:4321
npm run build    # astro check + static build to dist/
```

## Architecture

```mermaid
flowchart LR
  tokens[src/styles/tokens.css<br/>design tokens] --> global[global.css]
  run[src/data/run.json<br/>test run data] --> log[CommandLog]
  run --> footer[RunFooter]
  global --> base[layouts/Base.astro]
  base --> pages[src/pages/*.astro]
  log --> pages
  pages --> dist[dist/ static site] --> netlify[Netlify]
```

## CI

| Workflow | Runs                                            | When              |
| -------- | ----------------------------------------------- | ----------------- |
| `ci`     | commitlint, format, lint, `astro check` + build | every PR and push |
| Netlify  | production deploy from `main`, previews on PRs  | every PR and push |

## Reports

Site: **https://bill-adepoju.netlify.app** (once connected to Netlify).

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
- **Run data as a file.** The command log and footer read `src/data/run.json`. The site's
  own Cypress results replace this seed later, so the page replays an actual run.
- **CSS grid for the two columns.** The rail and main sit side by side on wide screens and
  stack on narrow ones. Checked at 360, 390, 768 and 1440 px with no horizontal scroll.
- **The CV is always one plain link away** in the footer; the bug hunt only adds a playful
  unlock on top.
