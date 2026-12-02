#!/usr/bin/env node
// Mechanical checks for the doc knowledge base. Zero dependencies.
// Usage: node scripts/check-docs.mjs [rootDir]   (exit 1 on errors)
import { existsSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const MAX_AGENTS_LINES = 120;
const MAX_REVIEW_AGE_DAYS = 90;
const STATUSES = ['accepted', 'proposed', 'rejected'];
const INDEXES = ['docs/design-docs/index.md', 'docs/product-specs/index.md'];
const PLAN_DIRS = ['docs/exec-plans/active', 'docs/exec-plans/completed'];
const DESIGN_DIR = 'docs/design-docs';
const DESIGN_NO_STATUS = ['index.md', 'core-beliefs.md'];
const QUALITY = 'docs/QUALITY_SCORE.md';
const PLANS = 'docs/PLANS.md';

const toPosix = (p) => p.split(sep).join('/');

function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });
}

// Remove fenced code blocks and inline code so example links are not checked.
// Keeps the newlines of removed blocks so line numbers stay right.
function stripCode(text) {
  return text
    .replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1[^\n]*$/gm, (block) => block.replace(/[^\n]/g, ''))
    .replace(/`[^`\n]*`/g, '');
}

// Returns [{ target, line }] for every markdown link or image.
function extractLinks(text) {
  const links = [];
  const re = /!?\[[^\]]*\]\(\s*<?([^)\s>]+)>?(?:\s+["'][^)]*["'])?\s*\)/g;
  stripCode(text).split('\n').forEach((lineText, i) => {
    for (const m of lineText.matchAll(re)) links.push({ target: m[1], line: i + 1 });
  });
  return links;
}

const isExternal = (t) => /^(https?:|mailto:|#)/i.test(t) || /^[a-z][a-z0-9+.-]*:/i.test(t);

/**
 * Check the docs under rootDir.
 * @param {string} rootDir
 * @param {{ today?: Date }} [opts]
 * @returns {{ errors: string[] }}
 */
export function checkDocs(rootDir, { today = new Date() } = {}) {
  const root = resolve(rootDir);
  const errors = [];
  const err = (file, problem, fix) => errors.push(`${file}: ${problem} Fix: ${fix}`);
  const rel = (abs) => toPosix(relative(root, abs));
  const read = (r) => readFileSync(join(root, r), 'utf8');

  const docFiles = walk(join(root, 'docs')).map(rel).filter((f) => f.endsWith('.md')).sort();
  const sources = ['AGENTS.md', 'ARCHITECTURE.md', ...docFiles].filter((f) => existsSync(join(root, f)));

  // 1. Links resolve. Also record who links to whom for the orphan checks.
  const inbound = new Map(); // target rel path -> Set of source rel paths
  for (const src of sources) {
    for (const { target, line } of extractLinks(read(src))) {
      if (isExternal(target)) continue;
      let pathPart;
      try {
        pathPart = decodeURI(target.split('#')[0].split('?')[0]);
      } catch {
        err(`${src}:${line}`, `malformed link "${target}" (bad % escape).`,
          'write a literal "%" as "%25", or fix the escape.');
        continue;
      }
      if (!pathPart) continue;
      const abs = pathPart.startsWith('/') ? join(root, pathPart) : resolve(root, dirname(src), pathPart);
      if (!existsSync(abs)) {
        err(`${src}:${line}`, `broken link "${target}" (no file at ${rel(abs)}).`,
          'point the link at an existing file or folder, or remove it.');
        continue;
      }
      const t = rel(abs);
      if (!inbound.has(t)) inbound.set(t, new Set());
      inbound.get(t).add(src);
    }
  }
  const linkedFrom = (target, from) => [...(inbound.get(target) ?? [])].some(from);

  // 2. AGENTS.md length.
  if (existsSync(join(root, 'AGENTS.md'))) {
    const lines = read('AGENTS.md').replace(/\n$/, '').split('\n').length;
    if (lines > MAX_AGENTS_LINES) {
      err('AGENTS.md', `has ${lines} lines, max is ${MAX_AGENTS_LINES}.`,
        'move detail into a file under docs/ and link it from AGENTS.md.');
    }
  } else {
    err('AGENTS.md', 'is missing.', 'create AGENTS.md at the repo root as the map of the docs.');
  }

  // 3. Each index links every sibling .md file.
  for (const index of INDEXES) {
    if (!existsSync(join(root, index))) {
      err(index, 'is missing.', `create ${index} with a table linking every doc in its folder.`);
      continue;
    }
    const folder = dirname(index);
    for (const f of docFiles) {
      if (f === index || dirname(f) !== folder) continue;
      if (!linkedFrom(f, (s) => s === index)) {
        err(index, `does not link ${f}.`, `add a row linking [${f.slice(folder.length + 1)}](${f.slice(folder.length + 1)}) to ${index}.`);
      }
    }
  }

  // 4. No orphans. Exec plans must be linked from PLANS.md instead.
  const inPlanDir = (f) => PLAN_DIRS.some((d) => f.startsWith(`${d}/`));
  for (const f of [...docFiles, 'ARCHITECTURE.md']) {
    if (!existsSync(join(root, f)) || inPlanDir(f)) continue;
    if (!linkedFrom(f, (s) => s !== f)) {
      err(f, 'is an orphan (not linked from AGENTS.md, an index, or any other doc).',
        'link it from AGENTS.md, the index of its folder, or a related doc; or delete it.');
    }
  }
  for (const d of PLAN_DIRS) {
    for (const abs of walk(join(root, d))) {
      const f = rel(abs);
      if (f.endsWith('/.gitkeep')) continue;
      if (!linkedFrom(f, (s) => s === PLANS)) {
        err(f, `is not linked from ${PLANS}.`, `add a link to ${f.slice('docs/'.length)} in the plans list of ${PLANS}.`);
      }
    }
  }

  // 5. Design doc status.
  const statusRe = new RegExp(`^Status:\\s*\`?(${STATUSES.join('|')})\\b`, 'im');
  for (const f of docFiles) {
    if (dirname(f) !== DESIGN_DIR || DESIGN_NO_STATUS.includes(f.slice(DESIGN_DIR.length + 1))) continue;
    if (!statusRe.test(read(f))) {
      err(f, `has no "Status:" line with one of ${STATUSES.join('|')}.`,
        `add a line like "Status: proposed." near the top.`);
    }
  }
  const designIndex = `${DESIGN_DIR}/index.md`;
  if (existsSync(join(root, designIndex))) checkIndexStatusColumn(read(designIndex), designIndex, err);

  // 6. QUALITY_SCORE freshness.
  if (!existsSync(join(root, QUALITY))) {
    err(QUALITY, 'is missing.', `create ${QUALITY} with a "Last reviewed: YYYY-MM-DD" line.`);
  } else {
    const m = read(QUALITY).match(/^Last reviewed:\s*(\d{4}-\d{2}-\d{2})/m);
    const reviewed = m && new Date(`${m[1]}T00:00:00Z`);
    if (!reviewed || Number.isNaN(reviewed.getTime())) {
      err(QUALITY, 'has no valid "Last reviewed: YYYY-MM-DD" line.',
        'review the scores and add "Last reviewed: <today, YYYY-MM-DD>".');
    } else {
      const todayUtc = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
      const age = Math.floor((todayUtc - reviewed.getTime()) / 86_400_000);
      if (age > MAX_REVIEW_AGE_DAYS) {
        err(QUALITY, `was last reviewed ${m[1]}, ${age} days ago (max ${MAX_REVIEW_AGE_DAYS} days).`,
          're-check each score against the code, update them, and set "Last reviewed:" to today.');
      }
    }
  }

  return { errors };
}

// If the design index has a table with a Status column, each row's value must be allowed.
function checkIndexStatusColumn(text, file, err) {
  let col = -1;
  for (const line of stripCode(text).split('\n')) {
    if (!line.trim().startsWith('|')) { col = -1; continue; }
    const cells = line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
    if (col === -1) { col = cells.findIndex((c) => /^status$/i.test(c)); continue; }
    if (cells.every((c) => /^:?-+:?$/.test(c))) continue;
    const value = (cells[col] ?? '').replace(/`/g, '').toLowerCase();
    if (!STATUSES.includes(value)) {
      const doc = cells[0].match(/\[([^\]]*)\]/)?.[1] ?? cells[0];
      err(file, `row for ${doc} has Status "${cells[col] ?? ''}".`, `set the Status cell to one of ${STATUSES.join('|')}.`);
    }
  }
}

// Run as CLI only when this file is the entry point. realpath so a symlinked path still matches.
const isMain = () => {
  try {
    return Boolean(process.argv[1]) && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
};

if (isMain()) {
  const root = process.argv[2] ?? resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const { errors } = checkDocs(root);
  if (errors.length) {
    console.error(`check-docs: ${errors.length} error(s)\n`);
    for (const e of errors) console.error(`- ${e}`);
    process.exit(1);
  }
  console.log('check-docs: OK');
}
