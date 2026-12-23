import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { BenchResponse } from './bench.types';

@Injectable()
export class BenchService {
  constructor(private readonly prisma: PrismaService) {}

  async getBench(): Promise<BenchResponse> {
    const rows = await this.prisma.employee.findMany({
      orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }],
    });
    const lastUpdated = rows.reduce<Date | null>(
      (latest, row) =>
        latest === null || row.updatedAt > latest ? row.updatedAt : latest,
      null,
    );
    return {
      lastUpdated: lastUpdated?.toISOString() ?? null,
      employees: rows.map((row) => ({
        id: row.id,
        firstName: row.firstName,
        lastName: row.lastName,
        profileDesc: row.profileDesc,
        role: row.role,
        skills: row.skills,
        // Decimal(5,2) fits a JS number exactly enough for a percentage.
        allocation: row.allocation.toNumber(),
        billable: row.billable,
      })),
    };
  }
}
