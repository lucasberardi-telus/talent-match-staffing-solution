import { Prisma } from '../generated/prisma/client';
import type { PrismaService } from '../prisma/prisma.service';
import { BenchService } from './bench.service';

function serviceWith(rows: unknown[]): BenchService {
  const prisma = {
    employee: { findMany: jest.fn().mockResolvedValue(rows) },
  } as unknown as PrismaService;
  return new BenchService(prisma);
}

const base = {
  sfId: 'SYNTH-0001',
  firstName: 'Test',
  lastName: 'Person',
  profileDesc: 'Synthetic profile.',
  role: 'Developer',
  skills: ['TypeScript'],
  billable: true,
  createdAt: new Date('2026-12-01T00:00:00Z'),
};

describe('BenchService', () => {
  it('returns the mirror fields as they are, with allocation as a number', async () => {
    const bench = await serviceWith([
      {
        ...base,
        id: 'a',
        allocation: new Prisma.Decimal('37.5'),
        updatedAt: new Date('2026-12-02T10:00:00Z'),
      },
    ]).getBench();

    expect(bench.employees).toEqual([
      {
        id: 'a',
        firstName: 'Test',
        lastName: 'Person',
        profileDesc: 'Synthetic profile.',
        role: 'Developer',
        skills: ['TypeScript'],
        allocation: 37.5,
        billable: true,
      },
    ]);
  });

  it('reports the latest update as lastUpdated', async () => {
    const bench = await serviceWith([
      {
        ...base,
        id: 'a',
        allocation: new Prisma.Decimal(0),
        updatedAt: new Date('2026-12-02T10:00:00Z'),
      },
      {
        ...base,
        id: 'b',
        sfId: 'SYNTH-0002',
        allocation: new Prisma.Decimal(100),
        updatedAt: new Date('2026-12-03T08:30:00Z'),
      },
    ]).getBench();

    expect(bench.lastUpdated).toBe('2026-12-03T08:30:00.000Z');
  });

  it('returns no employees and a null lastUpdated for an empty mirror', async () => {
    await expect(serviceWith([]).getBench()).resolves.toEqual({
      lastUpdated: null,
      employees: [],
    });
  });
});
