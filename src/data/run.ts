/**
 * The test run the landing page replays. Until the site's own Cypress results are wired in,
 * src/data/run.json is a seed with the same shape as the generated public/run.json.
 */
import seed from './run.json' with { type: 'json' };

export type TestState = 'passed' | 'failed' | 'pending' | 'flaky';

export interface RunStep {
  n: number;
  cmd: string;
  arg: string;
  state: TestState;
  durationMs: number;
  /** id of the landing-page section this step points at */
  target: string;
}

export interface Run {
  runId: string;
  startedAt: string;
  durationMs: number;
  totals: Record<TestState, number>;
  tests: RunStep[];
}

export const run = seed as Run;

/** Status glyphs from the spec: text marks, never icons. */
export const mark: Record<TestState, string> = {
  passed: '✓',
  failed: '✗',
  pending: '○',
  flaky: '~',
};
