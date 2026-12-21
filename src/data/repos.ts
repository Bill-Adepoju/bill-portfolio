/** The public test repos the site links to, with their CI badges and published reports. */
export interface Repo {
  name: string;
  summary: string;
  proves: string;
  github: string;
  /** Workflow file names whose status badges to show. */
  workflows: string[];
  reports: { label: string; url: string }[];
}

const gh = (name: string) => `https://github.com/Bill-Adepoju/${name}`;
const pages = (path: string) => `https://bill-adepoju.github.io/${path}`;

export const badge = (repo: Repo, workflow: string) =>
  `${repo.github}/actions/workflows/${workflow}.yml/badge.svg`;
export const workflowUrl = (repo: Repo, workflow: string) =>
  `${repo.github}/actions/workflows/${workflow}.yml`;

export const repos: Repo[] = [
  {
    name: 'parabank-qa',
    summary: 'Cypress UI and Frisby API tests for a demo bank, self-hosted in Docker.',
    proves: '62 tests, 13 real defects found and documented, nightly regression',
    github: gh('parabank-qa'),
    workflows: ['ci', 'nightly'],
    reports: [{ label: 'UI + API report', url: pages('parabank-qa/ui-and-api/') }],
  },
  {
    name: 'sauce-mobile-qa',
    summary: 'Android tests with WebdriverIO and Appium on an emulator in CI.',
    proves: '22 tests, video on failure, 4 findings in the app',
    github: gh('sauce-mobile-qa'),
    workflows: ['ci', 'nightly'],
    reports: [{ label: 'Allure report', url: pages('sauce-mobile-qa/allure/') }],
  },
  {
    name: 'stakehouse',
    summary:
      'A sportsbook with a naira wallet, built with 7 planted bugs and tested at every layer.',
    proves: 'Unit, API, contract, E2E, a11y, visual, k6, ZAP; 7/7 planted bugs caught',
    github: gh('stakehouse'),
    workflows: ['ci', 'nightly'],
    reports: [
      { label: 'All reports', url: pages('stakehouse/') },
      { label: 'Bug-proof', url: pages('stakehouse/bug-proof/') },
    ],
  },
  {
    name: 'stakehouse-contracts',
    summary: 'A Solidity bet-escrow contract with reentrancy, access-control and deadline tests.',
    proves: '38 tests, 100% line coverage, Slither clean',
    github: gh('stakehouse-contracts'),
    workflows: ['ci'],
    reports: [
      { label: 'Coverage', url: pages('stakehouse-contracts/coverage/') },
      { label: 'Gas', url: pages('stakehouse-contracts/gas/') },
    ],
  },
];

export const repoByName = (name: string): Repo => {
  const repo = repos.find((r) => r.name === name);
  if (!repo) throw new Error(`Unknown repo ${name}`);
  return repo;
};
