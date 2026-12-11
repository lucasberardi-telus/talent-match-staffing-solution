import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

// Applies the real migrations to a throwaway SQLite file, then checks the
// table the sync worker will write. All rows are synthetic.

const PRISMA = join(__dirname, '..', 'node_modules', '.bin', 'prisma');
const BACKEND = join(__dirname, '..');

function prisma(args: string[], databaseUrl: string): string {
  return execFileSync(PRISMA, args, {
    cwd: BACKEND,
    env: { ...process.env, DATABASE_URL: databaseUrl },
    encoding: 'utf8',
    stdio: 'pipe',
  });
}

const INSERT = `INSERT INTO sf_employee
  (id, sf_id, first_name, last_name, profile_desc, role, skills, allocation, billable, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

type Row = [
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  number,
  number,
  number,
];

function row(
  overrides: Partial<
    Record<'id' | 'sfId' | 'skills' | 'allocation', string | number>
  > = {},
): Row {
  return [
    String(overrides.id ?? '00000000-0000-4000-8000-000000000001'),
    String(overrides.sfId ?? 'SYNTH-0001'),
    'Test',
    'Person',
    'Synthetic profile for tests.',
    'Developer',
    String(overrides.skills ?? '["TypeScript","SQL"]'),
    Number(overrides.allocation ?? 50),
    1,
    Date.now(),
  ];
}

describe('sf_employee migration (integration)', () => {
  let dir: string;
  let db: DatabaseSync;

  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'tmss-db-'));
    const url = `file:${join(dir, 'test.db')}`;
    prisma(['migrate', 'deploy'], url);
    db = new DatabaseSync(join(dir, 'test.db'));
  });

  afterAll(() => {
    db?.close();
    rmSync(dir, { recursive: true, force: true });
  });

  beforeEach(() => {
    db.exec('DELETE FROM sf_employee');
  });

  it('has no drift between the migrations and the Prisma schema', () => {
    // --exit-code makes the command fail (status 2) when they differ.
    expect(() =>
      prisma(
        [
          'migrate',
          'diff',
          '--from-migrations',
          'prisma/migrations',
          '--to-schema',
          'prisma/schema.prisma',
          '--exit-code',
        ],
        `file:${join(dir, 'diff.db')}`,
      ),
    ).not.toThrow();
  });

  it('accepts a valid synthetic employee', () => {
    db.prepare(INSERT).run(...row());
    expect(db.prepare('SELECT COUNT(*) AS n FROM sf_employee').get()).toEqual({
      n: 1,
    });
  });

  it.each([0, 100, 37.5])('accepts allocation %s', (allocation) => {
    expect(() => db.prepare(INSERT).run(...row({ allocation }))).not.toThrow();
  });

  it.each([-1, 100.01, 101])('rejects allocation %s', (allocation) => {
    expect(() => db.prepare(INSERT).run(...row({ allocation }))).toThrow(
      /CHECK constraint/,
    );
  });

  it('rejects a second row with the same sf_id', () => {
    db.prepare(INSERT).run(...row());
    expect(() =>
      db
        .prepare(INSERT)
        .run(...row({ id: '00000000-0000-4000-8000-000000000002' })),
    ).toThrow(/UNIQUE constraint/);
  });

  // Element types are not checked: SQLite forbids subqueries in CHECK, so
  // the sync worker validates that every skill is a string.
  it.each(['TypeScript', '{"a":1}', '"TypeScript"', 'not json'])(
    'rejects skills that are not a JSON array: %s',
    (skills) => {
      expect(() => db.prepare(INSERT).run(...row({ skills }))).toThrow(
        /CHECK constraint/,
      );
    },
  );

  it('accepts an empty skills list', () => {
    expect(() =>
      db.prepare(INSERT).run(...row({ skills: '[]' })),
    ).not.toThrow();
  });
});
