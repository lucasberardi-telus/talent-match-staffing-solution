import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checksForStaged, fullGate, runChecks } from './git-hooks/checks.mjs';
import { GITLEAKS_INSTALL_HINT, SECRETS_SCAN, STAGED_PATHS_ARGS, parseStagedPaths, preCommit } from './git-hooks/pre-commit.mjs';

const ids = (checks) => checks.map((c) => `${c.pkg} ${c.name}`);

// A fake runner: records each command and fails the ones named in `failing`.
function fakeRun(failing = []) {
  const calls = [];
  const run = (command, args) => {
    const line = [command, ...args].join(' ');
    calls.push(line);
    return failing.includes(line) ? 1 : 0;
  };
  return { run, calls };
}

test('backend-only staged set runs the backend fast checks', () => {
  assert.deepEqual(ids(checksForStaged(['backend/src/main.ts'])), [
    'backend typecheck',
    'backend format:check',
    'backend lint',
    'backend test',
  ]);
});

test('frontend-only staged set runs typecheck and lint (no formatter yet)', () => {
  assert.deepEqual(ids(checksForStaged(['frontend/src/app/page.tsx'])), ['frontend typecheck', 'frontend lint']);
});

test('docs-only staged set runs the docs check only', () => {
  assert.deepEqual(ids(checksForStaged(['docs/PLANS.md', 'README.md'])), ['docs docs check']);
});

test('scripts-only staged set runs the scripts tests', () => {
  assert.deepEqual(ids(checksForStaged(['scripts/check-docs.mjs'])), ['scripts scripts tests']);
});

test('mixed staged set runs each group once, in a fixed order', () => {
  const staged = ['docs/a.md', 'frontend/x.ts', 'backend/a.ts', 'backend/b.ts', 'scripts/y.mjs'];
  assert.deepEqual(ids(checksForStaged(staged)), [
    'backend typecheck',
    'backend format:check',
    'backend lint',
    'backend test',
    'frontend typecheck',
    'frontend lint',
    'scripts scripts tests',
    'docs docs check',
  ]);
});

test('nothing-relevant staged set maps to no checks', () => {
  assert.deepEqual(checksForStaged(['.github/workflows/ci.yml', '.nvmrc']), []);
  assert.deepEqual(checksForStaged([]), []);
});

test('a backend .md file runs both backend checks and the docs check', () => {
  assert.deepEqual(ids(checksForStaged(['backend/README.md'])).at(-1), 'docs docs check');
});

test('runChecks stops at the first failure and names the check and package', () => {
  const { run, calls } = fakeRun(['pnpm run format:check']);
  const logs = [];
  const result = runChecks(checksForStaged(['backend/a.ts']), { hook: 'pre-commit', run, log: (m) => logs.push(m) });
  assert.equal(result.ok, false);
  assert.equal(result.failed.name, 'format:check');
  assert.deepEqual(calls, ['pnpm run typecheck', 'pnpm run format:check']);
  assert.match(logs.at(-1), /FAILED backend format:check/);
  assert.match(logs.at(-1), /--no-verify/);
});

test('runChecks runs each check in its own folder', () => {
  const cwds = [];
  runChecks(checksForStaged(['frontend/a.ts', 'docs/a.md']), {
    hook: 'pre-commit',
    root: '/repo',
    run: (_c, _a, cwd) => (cwds.push(cwd), 0),
    log: () => {},
  });
  assert.deepEqual(cwds, ['/repo/frontend', '/repo/frontend', '/repo']);
});

test('pre-commit runs the secrets scan after the package checks', () => {
  const { run, calls } = fakeRun();
  assert.equal(preCommit({ staged: ['frontend/a.ts'], gitleaks: true, run, log: () => {} }), 0);
  assert.deepEqual(calls, ['pnpm run typecheck', 'pnpm run lint', [SECRETS_SCAN.command, ...SECRETS_SCAN.args].join(' ')]);
});

test('pre-commit on docs-only changes still scans for secrets', () => {
  const { run, calls } = fakeRun();
  assert.equal(preCommit({ staged: ['.nvmrc'], gitleaks: true, run, log: () => {} }), 0);
  assert.deepEqual(calls, ['gitleaks git --pre-commit --staged --redact --verbose']);
});

test('pre-commit blocks when the secrets scan finds something', () => {
  const { run } = fakeRun(['gitleaks git --pre-commit --staged --redact --verbose']);
  assert.equal(preCommit({ staged: ['docs/a.md'], gitleaks: true, run, log: () => {} }), 1);
});

test('pre-commit fails with an install hint when gitleaks is missing', () => {
  const { run } = fakeRun();
  const logs = [];
  assert.equal(preCommit({ staged: ['docs/a.md'], gitleaks: false, run, log: (m) => logs.push(m) }), 1);
  assert.equal(logs.at(-1), GITLEAKS_INSTALL_HINT);
  assert.match(GITLEAKS_INSTALL_HINT, /brew install gitleaks/);
});

test('pre-commit does not scan when a package check already failed', () => {
  const { run, calls } = fakeRun(['pnpm run lint']);
  assert.equal(preCommit({ staged: ['frontend/a.ts'], gitleaks: true, run, log: () => {} }), 1);
  assert.ok(!calls.some((c) => c.startsWith('gitleaks')));
});

test('full gate matches the AGENTS.md gate', () => {
  assert.deepEqual(ids(fullGate()), [
    'frontend lint',
    'frontend typecheck',
    'frontend build',
    'backend lint',
    'backend format:check',
    'backend typecheck',
    'backend test',
    'backend test:integration',
    'backend build',
    'docs docs check',
    'scripts scripts tests',
  ]);
});

test('staged paths with non-ASCII names keep their checks', () => {
  assert.ok(STAGED_PATHS_ARGS.includes('-z'), 'git must print NUL-separated, unquoted paths');
  const staged = parseStagedPaths('docs/guía.md\0backend/src/señal.ts\0');
  assert.deepEqual(staged, ['docs/guía.md', 'backend/src/señal.ts']);
  const names = ids(checksForStaged(staged));
  assert.ok(names.includes('backend lint'));
  assert.ok(names.includes('docs docs check'));
});
