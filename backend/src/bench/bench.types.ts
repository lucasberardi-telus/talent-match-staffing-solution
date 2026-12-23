// GET /bench response. Field names follow sf_employee
// (prisma/schema.prisma), the source of truth for now; nothing is derived.
export interface BenchEmployee {
  id: string;
  firstName: string;
  lastName: string;
  profileDesc: string;
  role: string;
  skills: string[];
  allocation: number;
  billable: boolean;
}

export interface BenchResponse {
  /** Latest update in the mirror, ISO 8601; null when the mirror is empty. */
  lastUpdated: string | null;
  employees: BenchEmployee[];
}
