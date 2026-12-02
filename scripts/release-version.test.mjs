import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { releaseVersion } from './release-version.mjs';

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

test('CLI prints the tag for a sha and fails without one', () => {
  const script = fileURLToPath(new URL('./release-version.mjs', import.meta.url));
  const ok = spawnSync(process.execPath, [script, SHA_A], { encoding: 'utf8' });
  assert.equal(ok.status, 0);
  assert.match(ok.stdout.trim(), /^v\d{4}\.\d{2}\.\d{2}-357bafc$/);
  const bad = spawnSync(process.execPath, [script], { encoding: 'utf8' });
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /release-version: expected a commit sha/);
});
