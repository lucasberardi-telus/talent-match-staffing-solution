#!/usr/bin/env node
// Pre-commit hook: fast checks for the staged packages, then a secrets scan of the staged diff.
// Called by .githooks/pre-commit. Skip once with `git commit --no-verify`.
import { spawnSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { REPO_ROOT, checksForStaged, runChecks, runCommand } from './checks.mjs';

const HOOK = 'pre-commit';

// --verbose makes gitleaks print each finding's file and line; --redact hides the value.
export const SECRETS_SCAN = {
  name: 'secrets scan',
  pkg: 'repo',
  cwd: '.',
  command: 'gitleaks',
  args: ['git', '--pre-commit', '--staged', '--redact', '--verbose'],
};

export const GITLEAKS_INSTALL_HINT =
  'pre-commit: gitleaks is not installed, so the staged diff cannot be scanned for secrets.\n' +
  'Install it with `brew install gitleaks` (other systems: https://github.com/gitleaks/gitleaks#installing), then commit again.';

// -z prints paths NUL-separated and unquoted, so names with non-ASCII characters
// (docs/guía.md) match their checks instead of arriving as "docs/gu\303\255a.md".
export const STAGED_PATHS_ARGS = ['diff', '--cached', '--name-only', '-z'];
export const parseStagedPaths = (out) => out.split('\0').filter(Boolean);

function stagedPaths(root) {
  const r = spawnSync('git', STAGED_PATHS_ARGS, { cwd: root, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`git diff --cached failed: ${r.stderr}`);
  return parseStagedPaths(r.stdout);
}

const hasGitleaks = () => !spawnSync('gitleaks', ['version'], { stdio: 'ignore' }).error;

/**
 * @param {{ staged: string[], gitleaks: boolean, root?: string, run?: Function, log?: Function }} opts
 * @returns {number} exit status for the hook
 */
export function preCommit({ staged, gitleaks, root = REPO_ROOT, run = runCommand, log = console.error }) {
  const checks = checksForStaged(staged);
  if (checks.length === 0) log(`${HOOK}: no package, scripts or docs changes staged; only the secrets scan runs.`);
  if (!runChecks(checks, { hook: HOOK, root, run, log }).ok) return 1;
  if (!gitleaks) {
    log(GITLEAKS_INSTALL_HINT);
    return 1;
  }
  return runChecks([SECRETS_SCAN], { hook: HOOK, root, run, log }).ok ? 0 : 1;
}

const isMain = () => {
  try {
    return Boolean(process.argv[1]) && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
};

if (isMain()) {
  process.exit(preCommit({ staged: stagedPaths(REPO_ROOT), gitleaks: hasGitleaks() }));
}
