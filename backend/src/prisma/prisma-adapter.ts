import { PrismaPg } from '@prisma/adapter-pg';

// Builds the Postgres driver adapter. A `?schema=` in the URL (as Prisma's
// CLI understands it) selects that schema; tests use it to stay isolated.
export function postgresAdapter(databaseUrl: string): PrismaPg {
  const schema = new URL(databaseUrl).searchParams.get('schema') ?? undefined;
  return new PrismaPg({ connectionString: databaseUrl }, { schema });
}
