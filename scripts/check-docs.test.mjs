import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, copyFileSync, symlinkSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { checkDocs } from './check-docs.mjs';

const TODAY = new Date('2026-11-26T00:00:00Z');

// A minimal repo that passes every check.
function cleanFiles() {
  return {
    'AGENTS.md': '# Agents\n\nSee [arch](ARCHITECTURE.md), [plans](docs/PLANS.md), [quality](docs/QUALITY_SCORE.md), [design](docs/design-docs/index.md), [specs](docs/product-specs/index.md).\n',
    'ARCHITECTURE.md': '# Arch\n\n[Home](https://example.com) [mail](mailto:a@b.c) [top](#top)\n',
    'docs/PLANS.md': '# Plans\n\n- [debt](exec-plans/tech-debt-tracker.md)\n',
    'docs/QUALITY_SCORE.md': '# Quality\n\nLast reviewed: 2026-11-01.\n',
    'docs/exec-plans/tech-debt-tracker.md': '# Debt\n',
    'docs/exec-plans/active/.gitkeep': '',
    'docs/exec-plans/completed/.gitkeep': '',
    'docs/design-docs/index.md': '# Design\n\n| Doc | Status |\n|---|---|\n| [core-beliefs.md](core-beliefs.md) | accepted |\n| [0001-a.md](0001-a.md#why) | proposed |\n',
    'docs/design-docs/core-beliefs.md': '# Core\n',
    'docs/design-docs/0001-a.md': '# A\n\nStatus: proposed. Verified: no.\n',
    'docs/product-specs/index.md': '# Specs\n\n- [x](x.md)\n',
    'docs/product-specs/x.md': '# X\n\nBack to [design](../design-docs/).\n',
  };
}

function makeRepo(files) {
  const root = mkdtempSync(join(tmpdir(), 'check-docs-'));
  for (const [rel, content] of Object.entries(files)) {
    const p = join(root, rel);
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, content);
  }
  return root;
}

function run(mutate) {
  const files = cleanFiles();
  mutate?.(files);
  const root = makeRepo(files);
  try {
    return checkDocs(root, { today: TODAY }).errors;
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

function assertOneError(errors, ...needles) {
  assert.equal(errors.length, 1, `expected 1 error, got:\n${errors.join('\n')}`);
  for (const n of needles) assert.match(errors[0], n);
  assert.match(errors[0], /Fix:/);
}

test('clean repo has no errors', () => {
  assert.deepEqual(run(), []);
});

test('broken relative link is reported with file and fix', () => {
  const errors = run((f) => { f['ARCHITECTURE.md'] += '\n[gone](docs/missing.md#x)\n'; });
  assertOneError(errors, /ARCHITECTURE\.md/, /docs\/missing\.md/);
});

test('links inside code are ignored', () => {
  const errors = run((f) => { f['ARCHITECTURE.md'] += '\n```\n[x](nope.md)\n```\n`[y](nope2.md)`\n'; });
  assert.deepEqual(errors, []);
});

test('AGENTS.md over 120 lines fails', () => {
  const errors = run((f) => { f['AGENTS.md'] += 'line\n'.repeat(120); });
  assertOneError(errors, /AGENTS\.md/, /120/);
});

test('index missing a sibling doc fails', () => {
  const errors = run((f) => {
    f['docs/product-specs/y.md'] = '# Y\n';
    f['ARCHITECTURE.md'] += '\n[y](docs/product-specs/y.md)\n';
  });
  assertOneError(errors, /docs\/product-specs\/index\.md/, /y\.md/);
});

test('orphan doc fails', () => {
  const errors = run((f) => { f['docs/ORPHAN.md'] = '# O\n'; });
  assertOneError(errors, /docs\/ORPHAN\.md/, /orphan|not linked/i);
});

test('self-link does not save a doc from being an orphan', () => {
  const errors = run((f) => { f['docs/ORPHAN.md'] = '# O\n[me](ORPHAN.md)\n'; });
  assertOneError(errors, /docs\/ORPHAN\.md/);
});

test('exec plan not linked from PLANS.md fails', () => {
  const errors = run((f) => {
    f['docs/exec-plans/active/0001-x.md'] = '# Plan\n';
    f['AGENTS.md'] += '[plan](docs/exec-plans/active/0001-x.md)\n';
  });
  assertOneError(errors, /docs\/exec-plans\/active\/0001-x\.md/, /PLANS\.md/);
});

test('exec plan linked from PLANS.md passes', () => {
  const errors = run((f) => {
    f['docs/exec-plans/completed/0001-x.md'] = '# Plan\n';
    f['docs/PLANS.md'] += '- [p](exec-plans/completed/0001-x.md)\n';
  });
  assert.deepEqual(errors, []);
});

test('design doc without Status line fails', () => {
  const errors = run((f) => { f['docs/design-docs/0001-a.md'] = '# A\n'; });
  assertOneError(errors, /docs\/design-docs\/0001-a\.md/, /Status:/);
});

test('design doc with bad Status word fails', () => {
  const errors = run((f) => { f['docs/design-docs/0001-a.md'] = '# A\n\nStatus: maybe\n'; });
  assertOneError(errors, /0001-a\.md/, /Status:/);
});

test('design index row with bad status value fails', () => {
  const errors = run((f) => {
    f['docs/design-docs/index.md'] = f['docs/design-docs/index.md'].replace('| accepted |', '| draft |');
  });
  assertOneError(errors, /docs\/design-docs\/index\.md/, /core-beliefs\.md/, /draft/);
});

test('missing Last reviewed fails', () => {
  const errors = run((f) => { f['docs/QUALITY_SCORE.md'] = '# Q\n'; });
  assertOneError(errors, /QUALITY_SCORE\.md/, /Last reviewed/);
});

test('stale Last reviewed fails', () => {
  const errors = run((f) => { f['docs/QUALITY_SCORE.md'] = '# Q\n\nLast reviewed: 2026-08-01\n'; });
  assertOneError(errors, /QUALITY_SCORE\.md/, /90 days/);
});

test('Last reviewed exactly 90 days old passes', () => {
  const errors = run((f) => { f['docs/QUALITY_SCORE.md'] = '# Q\n\nLast reviewed: 2026-08-28\n'; });
  assert.deepEqual(errors, []);
});

test('broken link line number is right after a fenced code block', () => {
  const errors = run((f) => { f['ARCHITECTURE.md'] = '# Arch\n\n```\na\nb\n```\n[gone](missing.md)\n'; });
  assertOneError(errors, /ARCHITECTURE\.md:7:/, /missing\.md/);
});

test('malformed percent escape in a link is reported, not thrown', () => {
  const errors = run((f) => { f['ARCHITECTURE.md'] += '\n[x](100%.md)\n'; });
  assertOneError(errors, /ARCHITECTURE\.md:\d+:/, /malformed/, /100%\.md/);
});

test('CLI run through a symlinked path still checks and exits 1 on errors', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'check-docs-cli-'));
  try {
    mkdirSync(join(tmp, 'real', 'scripts'), { recursive: true });
    copyFileSync(fileURLToPath(new URL('./check-docs.mjs', import.meta.url)), join(tmp, 'real', 'scripts', 'check-docs.mjs'));
    symlinkSync(join(tmp, 'real'), join(tmp, 'link'));
    mkdirSync(join(tmp, 'broken'));
    const res = spawnSync(process.execPath, [join(tmp, 'link', 'scripts', 'check-docs.mjs'), join(tmp, 'broken')], { encoding: 'utf8' });
    assert.equal(res.status, 1, `stdout: ${res.stdout}\nstderr: ${res.stderr}`);
    assert.match(res.stderr, /AGENTS\.md: is missing/);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});
