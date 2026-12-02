import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { commitDate, releaseVersion } from './release-version.mjs';

// Synthetic shas; the first matches the spec's example merge.
const SHA_A = '357bafc0123456789abcdef0123456789abcdef0';
const SHA_B = '9f1e2d3c4b5a69788796a5b4c3d2e1f00f1e2d3c';

test('formats v<YYYY.MM.DD>-<7-char sha>', () => {
  assert.equal(releaseVersion(SHA_A, new Date('2026-12-02T15:00:00Z')), 'v2026.12.02-357bafc');
});

test('uses the UTC date, not the local one', () => {
  // 23:30 on 1 December in UTC-3 is already 2 December in UTC.
  assert.equal(releaseVersion(SHA_A, new Date('2026-12-01T23:30:00-03:00')), 'v2026.12.02-357bafc');
  assert.equal(releaseVersion(SHA_A, new Date('2026-12-02T23:59:59Z')), 'v2026.12.02-357bafc');
});

test('zero-pads month and day', () => {
  assert.equal(releaseVersion(SHA_A, new Date('2027-01-05T00:00:00Z')), 'v2027.01.05-357bafc');
});

test('two shas on the same day give distinct tags', () => {
  const day = new Date('2026-12-02T10:00:00Z');
  assert.notEqual(releaseVersion(SHA_A, day), releaseVersion(SHA_B, day));
});

test('lowercases the sha and accepts a short one', () => {
  assert.equal(releaseVersion('357BAFC', new Date('2026-12-02T00:00:00Z')), 'v2026.12.02-357bafc');
});

test('rejects a missing or malformed sha', () => {
  for (const bad of [undefined, '', '357baf', 'not-a-sha', `${SHA_A}0`]) {
    assert.throws(() => releaseVersion(bad, new Date('2026-12-02T00:00:00Z')), /commit sha/);
  }
});

test('rejects a missing or invalid date', () => {
  assert.throws(() => releaseVersion(SHA_A), /valid date/);
  assert.throws(() => releaseVersion(SHA_A, new Date('nope')), /valid date/);
});

// A throwaway repo with one commit whose committer date is fixed (synthetic content).
function repoWithCommit(committerDate) {
  const dir = mkdtempSync(join(tmpdir(), 'release-version-'));
  const git = (...args) =>
    spawnSync('git', args, {
      cwd: dir,
      encoding: 'utf8',
      env: {
        ...process.env,
        GIT_AUTHOR_NAME: 'test',
        GIT_AUTHOR_EMAIL: 'test@example.com',
        GIT_AUTHOR_DATE: '2001-01-01T00:00:00Z',
        GIT_COMMITTER_NAME: 'test',
        GIT_COMMITTER_EMAIL: 'test@example.com',
        GIT_COMMITTER_DATE: committerDate,
      },
    });
  git('init', '-q');
  writeFileSync(join(dir, 'a.txt'), 'synthetic\n');
  git('add', 'a.txt');
  git('-c', 'commit.gpgsign=false', 'commit', '-q', '-m', 'synthetic');
  const sha = git('rev-parse', 'HEAD').stdout.trim();
  return { dir, sha };
}

const SCRIPT = fileURLToPath(new URL('./release-version.mjs', import.meta.url));

test('the date comes from the commit, not from when the script runs', () => {
  // Committed at 23:30 on 1 March 2020 in UTC-3, which is 2 March in UTC; the
  // author date differs on purpose, so only the committer date can produce this.
  const { dir, sha } = repoWithCommit('2020-03-01T23:30:00-03:00');
  try {
    assert.equal(commitDate(sha, { cwd: dir }).toISOString(), '2020-03-02T02:30:00.000Z');
    const r = spawnSync(process.execPath, [SCRIPT, sha], { cwd: dir, encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    assert.equal(r.stdout.trim(), `v2020.03.02-${sha.slice(0, 7)}`);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('CLI fails without a sha, or with a sha the repo does not have', () => {
  const { dir } = repoWithCommit('2020-03-01T12:00:00Z');
  try {
    const none = spawnSync(process.execPath, [SCRIPT], { cwd: dir, encoding: 'utf8' });
    assert.equal(none.status, 1);
    assert.match(none.stderr, /release-version: expected a commit sha/);
    const unknown = spawnSync(process.execPath, [SCRIPT, SHA_B], { cwd: dir, encoding: 'utf8' });
    assert.equal(unknown.status, 1);
    assert.match(unknown.stderr, /could not read the committer date/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
