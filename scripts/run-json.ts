/**
 * Writes src/data/run.json, the test run the landing page's command log replays, from the
 * site's real Cypress results (mochawesome JSON in reports/raw/site/).
 *
 * Log steps and the tests behind them:
 *   1 visit  /                       ← visits the landing page
 *   2 get    [data-testid=pr-title]  ← shows the right engineer
 *   3 diff   team.config.ts +6 −3    ← covers fintech, iGaming and web3 (checks the diff, then the suites)
 *   4 should suites, 'all.pass'      ← every portfolio.cy.ts test (fails if any of them fails)
 *   5 checks 4 repos green           ← links 4 public repos
 *   6 hire   bill → 'hired'          ← hire-bill: status should be 'hired'
 * Totals count the six real tests (five portfolio tests plus hire-bill), not the log steps.
 *
 * Run: node scripts/run-json.ts   (after `npm run test:site` and `npm run test:hire`)
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Run, RunStep, TestState } from '../src/data/run.ts';

const RAW = 'reports/raw/site';
const OUT = 'src/data/run.json';

interface MochaTest {
  title: string;
  duration: number | null;
  pass: boolean;
  fail: boolean;
  pending: boolean;
  skipped: boolean;
}

interface MochaSuite {
  tests: MochaTest[];
  suites: MochaSuite[];
}

interface MochaReport {
  stats: { start: string; duration: number };
  results: MochaSuite[];
}

interface Attempts {
  tests: { title: string; attempts: string[] }[];
}

interface Result {
  title: string;
  state: TestState;
  durationMs: number;
}

const readJson = (path: string): unknown => JSON.parse(readFileSync(path, 'utf8'));

const flatten = (suite: MochaSuite): MochaTest[] => [
  ...suite.tests,
  ...suite.suites.flatMap(flatten),
];

/** Results of one spec, or undefined if that spec has not run. */
function readSpec(name: string): { report: MochaReport; results: Result[] } | undefined {
  const reportPath = join(RAW, `${name}.json`);
  if (!existsSync(reportPath)) return undefined;
  const report = readJson(reportPath) as MochaReport;

  const attemptsPath = join(RAW, `${name}.attempts.json`);
  const attempts = existsSync(attemptsPath) ? (readJson(attemptsPath) as Attempts).tests : [];

  const results = report.results.flatMap(flatten).map((test): Result => {
    const tries = attempts.find((a) => a.title === test.title)?.attempts.length ?? 1;
    let state: TestState = 'pending';
    if (test.fail) state = 'failed';
    else if (test.pass) state = tries > 1 ? 'flaky' : 'passed';
    return { title: test.title, state, durationMs: test.duration ?? 0 };
  });
  return { report, results };
}

const portfolio = readSpec('portfolio');
if (!portfolio) {
  throw new Error(`No ${RAW}/portfolio.json: run \`npm run test:site\` first.`);
}
const hire = readSpec('hire-bill');

const find = (results: Result[], title: string): Result => {
  const result = results.find((r) => r.title === title);
  if (!result) throw new Error(`No result for "${title}"; was the test renamed?`);
  return result;
};

const PORTFOLIO_TITLES = [
  'visits the landing page',
  'shows the right engineer',
  'covers fintech, iGaming and web3',
  'links 4 public repos',
  'bug hunt has 7 bugs',
] as const;
const HIRE_TITLE = "hire-bill: status should be 'hired'";

const portfolioTests = PORTFOLIO_TITLES.map((title) => find(portfolio.results, title));
const [visits, engineer, domains, repoLinks] = portfolioTests as [
  Result,
  Result,
  Result,
  Result,
  Result,
];

/** Not run yet counts as pending, never as passed. */
const hireBill: Result = hire
  ? find(hire.results, HIRE_TITLE)
  : { title: HIRE_TITLE, state: 'pending', durationMs: 0 };

/** One state for a group of tests: any failure fails it, then pending, then flaky. */
const combined = (results: Result[]): TestState => {
  for (const state of ['failed', 'pending', 'flaky'] as const) {
    if (results.some((r) => r.state === state)) return state;
  }
  return 'passed';
};

const step = (
  n: number,
  cmd: string,
  arg: string,
  target: string,
  result: Pick<Result, 'state' | 'durationMs'>,
): RunStep => ({ n, cmd, arg, state: result.state, durationMs: result.durationMs, target });

const tests: RunStep[] = [
  step(1, 'visit', '/', 'hero', visits),
  step(2, 'get', '[data-testid=pr-title]', 'hero', engineer),
  step(3, 'diff', 'team.config.ts +6 −3', 'diff', domains),
  step(4, 'should', "suites, 'all.pass'", 'suites', {
    state: combined(portfolioTests),
    durationMs: portfolioTests.reduce((sum, r) => sum + r.durationMs, 0),
  }),
  step(5, 'checks', '4 repos green', 'checks', repoLinks),
  step(6, 'hire', "bill → 'hired'", 'contact', hireBill),
];

const counted = [...portfolioTests, hireBill];
const totals: Record<TestState, number> = { passed: 0, failed: 0, pending: 0, flaky: 0 };
for (const result of counted) totals[result.state] += 1;

const previous = existsSync(OUT) ? (readJson(OUT) as Partial<Run>) : {};
const runNumber = process.env.GITHUB_RUN_NUMBER;
const runId = runNumber ? runNumber.padStart(4, '0') : (previous.runId ?? '0000');

const run: Run = {
  runId,
  startedAt: new Date(portfolio.report.stats.start).toISOString(),
  durationMs: portfolio.report.stats.duration + (hire?.report.stats.duration ?? 0),
  totals,
  tests,
};

writeFileSync(OUT, `${JSON.stringify(run, null, 2)}\n`);
console.log(
  `${OUT} → run ${runId}: ${String(totals.passed)} passed, ${String(totals.failed)} failed, ` +
    `${String(totals.pending)} pending, ${String(totals.flaky)} flaky`,
);
