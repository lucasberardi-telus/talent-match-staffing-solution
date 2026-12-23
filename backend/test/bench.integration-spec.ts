import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseEnv } from 'node:util';
import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { PrismaService } from '../src/prisma/prisma.service';
import { SEED_EMPLOYEES } from '../src/seed/employees';
import { seedEmployees } from '../src/seed/seed-employees';

// Serves GET /bench from a throwaway schema on the Postgres in DATABASE_URL,
// migrated with the real migrations and filled by the development seed. With
// no reachable Postgres the suite fails on purpose (`docker compose up -d postgres`).

const BACKEND = join(__dirname, '..');
const PRISMA = join(BACKEND, 'node_modules', '.bin', 'prisma');

// Reads backend/.env directly: process.loadEnvFile writes the real
// process.env, which Jest's per-test copy doesn't see.
function serverUrl(): string {
  const envFile = join(BACKEND, '.env');
  const url =
    process.env.DATABASE_URL ??
    (existsSync(envFile)
      ? parseEnv(readFileSync(envFile, 'utf8')).DATABASE_URL
      : undefined);
  if (!url?.startsWith('postgres')) {
    throw new Error('DATABASE_URL must be a postgresql:// URL.');
  }
  return url;
}

function prisma(args: string[], databaseUrl: string, input?: string): void {
  execFileSync(PRISMA, args, {
    cwd: BACKEND,
    env: { ...process.env, DATABASE_URL: databaseUrl },
    input,
    stdio: 'pipe',
  });
}

type BenchBody = {
  lastUpdated: string | null;
  employees: Record<string, unknown>[];
};

describe('GET /bench (integration)', () => {
  const server = serverUrl();
  const schema = `tmss_bench_${process.pid}_${Date.now()}`;
  const url = new URL(server);
  url.searchParams.set('schema', schema);
  let app: INestApplication<App>;
  let db: PrismaService;

  beforeAll(async () => {
    prisma(['migrate', 'deploy'], url.toString());
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(ConfigService)
      .useValue(
        new ConfigService({
          PORT: 3001,
          FRONTEND_URL: 'http://localhost:3000',
          DATABASE_URL: url.toString(),
        }),
      )
      .compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
    db = app.get(PrismaService);
  });

  afterAll(async () => {
    await app?.close();
    prisma(
      ['db', 'execute', '--stdin'],
      server,
      `DROP SCHEMA IF EXISTS "${schema}" CASCADE;`,
    );
  });

  async function getBench(): Promise<BenchBody> {
    const response = await request(app.getHttpServer())
      .get('/bench')
      .expect(200);
    return response.body as BenchBody;
  }

  it('returns an empty list and no lastUpdated for an empty mirror', async () => {
    await db.employee.deleteMany();
    await expect(getBench()).resolves.toEqual({
      lastUpdated: null,
      employees: [],
    });
  });

  it('serves every seeded employee with exactly the mirror fields', async () => {
    await seedEmployees(db);
    const bench = await getBench();

    expect(bench.employees).toHaveLength(SEED_EMPLOYEES.length);
    expect(Number.isNaN(Date.parse(bench.lastUpdated ?? ''))).toBe(false);
    for (const employee of bench.employees) {
      expect(Object.keys(employee).sort()).toEqual(
        [
          'allocation',
          'billable',
          'firstName',
          'id',
          'lastName',
          'profileDesc',
          'role',
          'skills',
        ].sort(),
      );
    }
    const withoutKey = (record: Record<string, unknown>, key: string) =>
      Object.fromEntries(Object.entries(record).filter(([k]) => k !== key));
    const seeded = SEED_EMPLOYEES.map((e) => withoutKey({ ...e }, 'sfId'));
    const served = bench.employees.map((e) => withoutKey(e, 'id'));
    expect(served).toEqual(expect.arrayContaining(seeded));
  });

  it('leaves the same employees when the seed runs again', async () => {
    const before = await getBench();
    await seedEmployees(db);
    const after = await getBench();

    expect(after.employees).toEqual(before.employees);
  });
});
