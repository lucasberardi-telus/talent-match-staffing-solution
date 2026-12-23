export interface Env {
  PORT: number;
  FRONTEND_URL: string;
  DATABASE_URL: string;
}

const DEFAULT_PORT = 3001;
const DEFAULT_FRONTEND_URL = 'http://localhost:3000';

function parsePort(value: unknown): number {
  if (value === undefined || value === '') return DEFAULT_PORT;
  // Plain decimal digits only: Number() would also accept "0x10", "1e3", " 3000".
  const port =
    typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : NaN;
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(
      `PORT must be an integer from 1 to 65535, got ${JSON.stringify(value)}`,
    );
  }
  return port;
}

/**
 * Returns the origin (scheme://host[:port]) the browser sends in the Origin
 * header, so CORS matches exactly. A trailing "/" is dropped. A path, query,
 * hash, or credentials are rejected: an origin has none, so they mean a
 * misconfigured value.
 */
function parseOrigin(value: unknown): string {
  if (value === undefined || value === '') return DEFAULT_FRONTEND_URL;
  const url =
    typeof value === 'string' && URL.canParse(value) ? new URL(value) : null;
  const isOrigin =
    url !== null &&
    (url.protocol === 'http:' || url.protocol === 'https:') &&
    url.pathname === '/' &&
    !url.search &&
    !url.hash &&
    !url.username &&
    !url.password;
  if (!isOrigin) {
    throw new Error(
      `FRONTEND_URL must be an http(s) origin like http://localhost:3000 (no path), got ${JSON.stringify(value)}`,
    );
  }
  return url.origin;
}

// Required: the API reads the employee mirror. Only the scheme is checked, and
// the value is never echoed, so a password can't reach the logs.
function parseDatabaseUrl(value: unknown): string {
  if (
    typeof value !== 'string' ||
    !/^postgres(ql)?:\/\//.test(value) ||
    !URL.canParse(value)
  ) {
    throw new Error('DATABASE_URL must be a postgresql:// URL');
  }
  return value;
}

/** Checks env vars at boot so a bad value stops startup, not a request. */
export function validateEnv(
  config: Record<string, unknown>,
): Env & Record<string, unknown> {
  return {
    ...config,
    PORT: parsePort(config.PORT),
    FRONTEND_URL: parseOrigin(config.FRONTEND_URL),
    DATABASE_URL: parseDatabaseUrl(config.DATABASE_URL),
  };
}
