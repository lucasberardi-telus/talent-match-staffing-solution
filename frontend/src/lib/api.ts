import "server-only";

// The one module that calls the backend from the server. API_URL is read at
// request time so one image works in every environment (the container sets
// it); NEXT_PUBLIC_API_URL is the local `npm run dev` fallback.
function apiUrl(): string {
  const url = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL;
  if (!url) throw new Error("API_URL is not set");
  return url.replace(/\/$/, "");
}

// GET /bench, shaped like sf_employee (backend prisma/schema.prisma).
export type BenchEmployee = {
  id: string;
  firstName: string;
  lastName: string;
  profileDesc: string;
  role: string;
  skills: string[];
  allocation: number;
  billable: boolean;
};

export type Bench = {
  lastUpdated: string | null;
  employees: BenchEmployee[];
};

export async function getBench(): Promise<Bench> {
  const response = await fetch(`${apiUrl()}/bench`, { cache: "no-store" });
  if (!response.ok) throw new Error(`GET /bench failed with ${response.status}`);
  return (await response.json()) as Bench;
}
