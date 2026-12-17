import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.ts';

let pool: Pool | null = null;
let dbInstance: NodePgDatabase<typeof schema> | null = null;

export function getPostgresConnectionString(): string | null {
  const rawUrl = process.env.DATABASE_URL?.trim();
  if (rawUrl && /^postgres(ql)?:\/\//i.test(rawUrl)) {
    return rawUrl;
  }

  const host = process.env.PGHOST?.trim() || process.env.SQL_HOST?.trim();
  const user = process.env.PGUSER?.trim() || process.env.SQL_USER?.trim();
  const password = process.env.PGPASSWORD ?? process.env.SQL_PASSWORD ?? '';
  const database = process.env.PGDATABASE?.trim() || process.env.SQL_DB_NAME?.trim();
  const port = process.env.PGPORT?.trim() || process.env.SQL_PORT?.trim() || '5432';

  if (host && user && database) {
    const auth = password
      ? `${encodeURIComponent(user)}:${encodeURIComponent(password)}`
      : encodeURIComponent(user);
    return `postgresql://${auth}@${host}:${port}/${encodeURIComponent(database)}`;
  }

  return null;
}

export function isPostgresConfigured(): boolean {
  return Boolean(getPostgresConnectionString());
}

function shouldUseSsl(connStr: string): boolean | { rejectUnauthorized: boolean } {
  const sslEnv = process.env.DATABASE_SSL?.trim().toLowerCase();
  if (sslEnv === 'true' || sslEnv === '1' || sslEnv === 'require') {
    return { rejectUnauthorized: false };
  }
  if (sslEnv === 'false' || sslEnv === '0' || sslEnv === 'disable') {
    return false;
  }
  if (/sslmode=(require|verify-ca|verify-full)/i.test(connStr)) {
    return { rejectUnauthorized: false };
  }
  if (/sslmode=disable/i.test(connStr)) {
    return false;
  }
  // Local Ubuntu PostgreSQL defaults to no SSL unless explicitly requested
  if (/@(localhost|127\.0\.0\.1|::1|postgres|db)(:|\/)/i.test(connStr)) {
    return false;
  }
  return false;
}

export function getPgPool(): Pool {
  if (!pool) {
    const connectionString = getPostgresConnectionString();
    if (!connectionString) {
      throw new Error(
        'PostgreSQL is not configured. Set DATABASE_URL (e.g. postgresql://user:pass@localhost:5432/dashamarg) in .env.',
      );
    }
    pool = new Pool({
      connectionString,
      ssl: shouldUseSsl(connectionString),
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 8_000,
    });
  }
  return pool;
}

export function getPgDb(): NodePgDatabase<typeof schema> {
  if (!dbInstance) {
    dbInstance = drizzle(getPgPool(), { schema });
  }
  return dbInstance;
}

export async function closePgPool(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
    dbInstance = null;
  }
}
