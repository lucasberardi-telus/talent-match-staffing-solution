// Check lists and a runner for the git hooks in .githooks/. Zero dependencies.
// pre-commit.mjs runs the checks for the staged paths; pre-push.mjs runs the full gate.
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

// One check: a named command run in a folder of the repo. `pkg` names where it runs.
const pnpmScript = (pkg, script) => ({
  name: script,
  pkg,
  cwd: pkg,
  command: 'pnpm',
  args: ['run', script],
});

const DOCS_CHECK = { name: 'docs check', pkg: 'docs', cwd: '.', command: 'node', args: ['scripts/check-docs.mjs'] };
// Node expands the quoted glob itself; no shell is involved.
const SCRIPTS_TESTS = { name: 'scripts tests', pkg: 'scripts', cwd: '.', command: 'node', args: ['--test', 'scripts/*.test.mjs'] };

// Pre-commit: fast checks only. Builds and integration tests wait for pre-push.
const BACKEND_FAST = ['typecheck', 'format:check', 'lint', 'test'].map((s) => pnpmScript('backend', s));
const FRONTEND_FAST = ['typecheck', 'lint'].map((s) => pnpmScript('frontend', s));

/**
 * The pre-commit checks for a set of staged paths, in run order.
 * The secrets scan is not here: pre-commit.mjs always runs it after these.
 * @param {string[]} stagedPaths repo-relative paths, as `git diff --cached --name-only` prints them
 */
export function checksForStaged(stagedPaths) {
  const touches = (prefix) => stagedPaths.some((p) => p.startsWith(prefix));
  const checks = [];
  if (touches('backend/')) checks.push(...BACKEND_FAST);
  if (touches('frontend/')) checks.push(...FRONTEND_FAST);
  if (touches('scripts/')) checks.push(SCRIPTS_TESTS);
  if (stagedPaths.some((p) => p.toLowerCase().endsWith('.md'))) checks.push(DOCS_CHECK);
  return checks;
}

/** The repository gate from AGENTS.md, in run order. Pre-push runs all of it. */
export function fullGate() {
  return [
    pnpmScript('frontend', 'lint'),
    pnpmScript('frontend', 'typecheck'),
    pnpmScript('frontend', 'build'),
    pnpmScript('backend', 'lint'),
    pnpmScript('backend', 'format:check'),
    pnpmScript('backend', 'typecheck'),
    pnpmScript('backend', 'test'),
    pnpmScript('backend', 'test:integration'),
    pnpmScript('backend', 'build'),
    DOCS_CHECK,
    SCRIPTS_TESTS,
  ];
}

export const describeCheck = (c) => `${c.pkg} ${c.name} (${[c.command, ...c.args].join(' ')} in ${c.cwd === '.' ? 'repo root' : `${c.cwd}/`})`;

/**
 * Run checks in order and stop at the first failure.
 * @param {Array<{name: string, pkg: string, cwd: string, command: string, args: string[]}>} checks
 * @param {{ hook: string, root?: string, run?: Function, log?: Function }} opts
 *   `run(command, args, cwd)` returns an exit status; it is injectable for tests.
 * @returns {{ ok: boolean, failed?: object }}
 */
export function runChecks(checks, { hook, root = REPO_ROOT, run = runCommand, log = console.error }) {
  for (const check of checks) {
    log(`${hook}: ${describeCheck(check)}`);
    const status = run(check.command, check.args, resolve(root, check.cwd));
    if (status !== 0) {
      log(`\n${hook}: FAILED ${check.pkg} ${check.name}. Fix it and retry, or skip the hook once with --no-verify.`);
      return { ok: false, failed: check };
    }
  }
  return { ok: true };
}

// pnpm is a .cmd file on Windows, which Node only spawns through a shell. The
// command and arguments are the fixed strings above, never input from a user.
export function runCommand(command, args, cwd) {
  // nosemgrep: javascript.lang.security.audit.spawn-shell-true.spawn-shell-true
  const result = spawnSync(command, args, { cwd, stdio: 'inherit', shell: process.platform === 'win32' });
  if (result.error) {
    console.error(`could not start "${command}": ${result.error.message}`);
    return 1;
  }
  return result.status ?? 1;
}
