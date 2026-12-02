#!/usr/bin/env node
// Computes the release version for a commit: v<YYYY.MM.DD>-<7-char sha>, date in UTC.
// Automatic and sortable, unique per commit, and needs no version-bump commits.
// Usage: node scripts/release-version.mjs <sha>   (prints the tag; exit 1 on a bad sha)
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const SHORT_SHA_LENGTH = 7;

/**
 * @param {string} sha full or abbreviated commit sha (at least 7 hex characters)
 * @param {Date} [date] the release date; its UTC calendar day is used
 * @returns {string}
 */
export function releaseVersion(sha, date = new Date()) {
  if (!/^[0-9a-f]{7,40}$/i.test(sha ?? '')) {
    throw new Error(`expected a commit sha of 7 to 40 hex characters, got "${sha}"`);
  }
  if (Number.isNaN(date.getTime())) throw new Error('expected a valid date');
  const pad = (n) => String(n).padStart(2, '0');
  const day = `${date.getUTCFullYear()}.${pad(date.getUTCMonth() + 1)}.${pad(date.getUTCDate())}`;
  return `v${day}-${sha.slice(0, SHORT_SHA_LENGTH).toLowerCase()}`;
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
    console.log(releaseVersion(process.argv[2]));
  } catch (e) {
    console.error(`release-version: ${e.message}`);
    process.exit(1);
  }
}
