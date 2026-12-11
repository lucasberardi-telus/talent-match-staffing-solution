import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseEnv } from 'node:util';

// Applies the real migrations to a throwaway schema on the Postgres server in
// DATABASE_URL, then checks the table the sync worker will write. All rows are
// synthetic. With no reachable Postgres the suite fails on purpose: start one
// with `docker compose up -d` (README "Backend").

const PRISMA = join(__dirname, '..', 'node_modules', '.bin', 'prisma');
const BACKEND = join(__dirname, '..');

function serverUrl(): string {
  const envFile = join(BACKEND, '.env');
  if (!process.env.DATABASE_URL && existsSync(envFile)) {
    // Not process.loadEnvFile: it writes the real process env, and Jest gives
    // each test file its own copy of process.env.
    Object.assign(process.env, parseEnv(readFileSync(envFile, 'utf8')));
  }
  const url = process.env.DATABASE_URL;
  if (!url?.startsWith('postgresql')) {
    throw new Error(
      'DATABASE_URL must be a postgresql:// URL. Copy backend/.env.example to backend/.env or set it in the environment.',
    );
  }
  return url;
}

// Host, port and database only, so a password never reaches the test output.
function describeServer(url: string): string {
  const { hostname, port, pathname } = new URL(url);
  return `${hostname}:${port || '5432'}${pathname}`;
}

function withSchema(url: string, schema: string): string {
  const parsed = new URL(url);
  parsed.searchParams.set('schema', schema);
  return parsed.toString();
}

// Runs the Prisma CLI. On failure the error message carries Prisma's output,
// which includes the Postgres error text.
function prisma(args: string[], databaseUrl: string, input?: string): string {
  try {
    return execFileSync(PRISMA, args, {
      cwd: BACKEND,
      env: { ...process.env, DATABASE_URL: databaseUrl },
      encoding: 'utf8',
      input,
      stdio: 'pipe',
    });
  } catch (error) {
    const { stdout, stderr } = error as { stdout?: string; stderr?: string };
    throw new Error(`prisma ${args.join(' ')} failed:\n${stdout}\n${stderr}`, {
      cause: error,
    });
  }
}

type Row = {
  id: string;
  sfId: string;
  firstName: string;
  lastName: string;
  profileDesc: string;
  role: string;
  skills: string[] | null;
  allocation: number;
  billable: boolean;
};

function row(
  overrides: Partial<Pick<Row, 'id' | 'sfId' | 'skills' | 'allocation'>> = {},
): Row {
  return {
    id: '00000000-0000-4000-8000-000000000001',
    sfId: 'SYNTH-0001',
    firstName: 'Test',
    lastName: 'Person',
    profileDesc: 'Synthetic profile for tests.',
    role: 'Developer',
    skills: ['TypeScript', 'SQL'],
    allocation: 50,
    billable: true,
    ...overrides,
  };
}

function text(value: string): string {
  return `'${value.replaceAll("'", "''")}'`;
}

function values(r: Row): string {
  const skills =
    r.skills === null
      ? 'NULL'
      : `ARRAY[${r.skills.map(text).join(', ')}]::text[]`;
  return [
    text(r.id),
    text(r.sfId),
    text(r.firstName),
    text(r.lastName),
    text(r.profileDesc),
    text(r.role),
    skills,
    String(r.allocation),
    String(r.billable),
    'now()',
  ].join(', ');
}

describe('sf_employee migration (integration)', () => {
  const server = serverUrl();
  // Unique per run, so parallel runs on one server do not collide.
  const schema = `tmss_test_${process.pid}_${Date.now()}`;
  const url = withSchema(server, schema);
  const table = `"${schema}".sf_employee`;
  let migrated = false;

  // Each script empties the table first, so tests do not depend on order.
  // A script runs as one transaction: a failed insert leaves nothing behind.
  function sql(script: string): void {
    prisma(
      ['db', 'execute', '--stdin'],
      server,
      `DELETE FROM ${table};\n${script}`,
    );
  }

  function insert(...rows: Row[]): string {
    return `INSERT INTO ${table}
      (id, sf_id, first_name, last_name, profile_desc, role, skills, allocation, billable, updated_at)
      VALUES ${rows.map((r) => `(${values(r)})`).join(', ')};`;
  }

  beforeAll(() => {
    try {
      prisma(['migrate', 'deploy'], url);
    } catch (error) {
      throw new Error(
        `Could not apply the migrations to Postgres at ${describeServer(server)}. ` +
          'Is it running? Start it with `docker compose up -d` from the repository root.\n' +
          (error as Error).message,
        { cause: error },
      );
    }
    migrated = true;
  });

  afterAll(() => {
    if (migrated) {
      prisma(
        ['db', 'execute', '--stdin'],
        server,
        `DROP SCHEMA IF EXISTS "${schema}" CASCADE;`,
      );
    }
  });

  it('has no drift between the migrated database and the Prisma schema', () => {
    // Compares the schema the migrations built with schema.prisma. No shadow
    // database is needed. --exit-code makes a difference fail with status 2.
    expect(() =>
      prisma(
        [
          'migrate',
          'diff',
          '--from-config-datasource',
          '--to-schema',
          'prisma/schema.prisma',
          '--exit-code',
        ],
        url,
      ),
    ).not.toThrow();
  });

  it('accepts a valid synthetic employee', () => {
    expect(() =>
      sql(`${insert(row())}
        DO $$ BEGIN
          IF (SELECT count(*) FROM ${table}) <> 1 THEN
            RAISE EXCEPTION 'expected one row';
          END IF;
        END $$;`),
    ).not.toThrow();
  });

  it.each([0, 100, 37.5])('accepts allocation %s', (allocation) => {
    expect(() => sql(insert(row({ allocation })))).not.toThrow();
  });

  it.each([-1, 100.01, 101])('rejects allocation %s', (allocation) => {
    expect(() => sql(insert(row({ allocation })))).toThrow(
      /sf_employee_allocation_range/,
    );
  });

  it('rejects a second row with the same sf_id', () => {
    expect(() =>
      sql(insert(row(), row({ id: '00000000-0000-4000-8000-000000000002' }))),
    ).toThrow(/Unique constraint failed on the fields: \(`sf_id`\)/);
  });

  it('accepts an empty skills list', () => {
    expect(() => sql(insert(row({ skills: [] })))).not.toThrow();
  });

  it('rejects null skills', () => {
    expect(() => sql(insert(row({ skills: null })))).toThrow(
      /null value in column "skills"|Failing row contains/,
    );
  });
});
