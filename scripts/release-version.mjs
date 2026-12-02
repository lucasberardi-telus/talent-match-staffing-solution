#!/usr/bin/env node
// Computes the release version for a commit: v<YYYY.MM.DD>-<7-char sha>, where the
// date is the commit's committer date as a UTC day. Taking the date from the commit,
// not the clock, gives a rerun of the same commit the same tag.
// Automatic and sortable, unique per commit, and needs no version-bump commits.
// Usage: node scripts/release-version.mjs <sha>   (run inside the repo; prints the tag,
// exit 1 on a bad or unknown sha)
import { spawnSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const SHORT_SHA_LENGTH = 7;

function assertSha(sha) {
  if (!/^[0-9a-f]{7,40}$/i.test(sha ?? '')) {
    throw new Error(`expected a commit sha of 7 to 40 hex characters, got "${sha}"`);
  }
}

/**
 * @param {string} sha full or abbreviated commit sha (at least 7 hex characters)
 * @param {Date} date the commit's date; its UTC calendar day is used
 * @returns {string}
 */
export function releaseVersion(sha, date) {
  assertSha(sha);
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) throw new Error('expected a valid date');
  const pad = (n) => String(n).padStart(2, '0');
  const day = `${date.getUTCFullYear()}.${pad(date.getUTCMonth() + 1)}.${pad(date.getUTCDate())}`;
  return `v${day}-${sha.slice(0, SHORT_SHA_LENGTH).toLowerCase()}`;
}

/**
 * The committer date of a commit in the git repository at `cwd`.
 * @param {string} sha
 * @param {{ cwd?: string }} [opts]
 * @returns {Date}
 */
export function commitDate(sha, { cwd = process.cwd() } = {}) {
  const r = spawnSync('git', ['show', '-s', '--format=%cI', sha, '--'], { cwd, encoding: 'utf8' });
  const date = new Date(r.stdout?.trim() ?? '');
  if (r.status !== 0 || Number.isNaN(date.getTime())) {
    throw new Error(`could not read the committer date of "${sha}": ${(r.stderr ?? '').trim() || 'no date'}`);
  }
  return date;
}

const isMain = () => {
  try {
    return Boolean(process.argv[1]) && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
};

if (isMain()) {
  try {
    const sha = process.argv[2];
    assertSha(sha); // before git sees it
    console.log(releaseVersion(sha, commitDate(sha)));
  } catch (e) {
    console.error(`release-version: ${e.message}`);
    process.exit(1);
  }
}
