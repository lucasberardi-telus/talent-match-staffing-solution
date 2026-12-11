import type { PrismaClient } from '../generated/prisma/client';
import { SEED_EMPLOYEES } from './employees';

/** Upserts the invented employees by sfId, so a rerun leaves the same rows. */
export async function seedEmployees(prisma: PrismaClient): Promise<number> {
  for (const { sfId, ...fields } of SEED_EMPLOYEES) {
    await prisma.employee.upsert({
      where: { sfId },
      create: { sfId, ...fields },
      update: fields,
    });
  }
  return SEED_EMPLOYEES.length;
}
