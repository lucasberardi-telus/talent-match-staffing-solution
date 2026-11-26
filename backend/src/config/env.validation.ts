export interface Env {
  PORT: number;
  FRONTEND_URL: string;
}

const DEFAULT_PORT = 3001;
const DEFAULT_FRONTEND_URL = 'http://localhost:3000';

function parsePort(value: unknown): number {
  if (value === undefined || value === '') return DEFAULT_PORT;
  const port = typeof value === 'string' ? Number(value) : NaN;
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(
      `PORT must be an integer from 1 to 65535, got ${JSON.stringify(value)}`,
    );
  }
  return port;
}

function parseUrl(value: unknown): string {
  if (value === undefined || value === '') return DEFAULT_FRONTEND_URL;
  if (typeof value !== 'string' || !URL.canParse(value)) {
    throw new Error(
      `FRONTEND_URL must be a valid URL, got ${JSON.stringify(value)}`,
    );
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
    FRONTEND_URL: parseUrl(config.FRONTEND_URL),
  };
}
