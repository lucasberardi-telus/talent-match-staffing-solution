import { existsSync } from 'node:fs';
import { PrismaClient } from '../generated/prisma/client';
import { postgresAdapter } from '../prisma/prisma-adapter';
import { seedEmployees } from './seed-employees';

// Development seed: fills sf_employee with invented employees. Never run it
// against a database that holds real data: the sync worker owns sf_employee.
async function main(): Promise<void> {
  // Like prisma.config.ts: a variable already set wins over backend/.env.
  if (!process.env.DATABASE_URL && existsSync('.env')) {
    process.loadEnvFile('.env');
  }
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl?.startsWith('postgres')) {
    throw new Error('DATABASE_URL must be a postgresql:// URL');
  }
  const prisma = new PrismaClient({ adapter: postgresAdapter(databaseUrl) });
  try {
    const count = await seedEmployees(prisma);
    console.log(`Seeded ${count} sample employees.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
