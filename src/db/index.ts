import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool, type PoolConfig } from 'pg';
import * as schema from './schema.ts';

let cachedPool: Pool | null = null;
let cachedDb: ReturnType<typeof drizzle<typeof schema>> | null = null;

function shouldUseSsl(connectionString?: string, host?: string): boolean {
  const explicit = (process.env['SQL_SSL'] || '').toLowerCase();
  if (explicit === 'true' || explicit === '1') return true;
  if (explicit === 'false' || explicit === '0') return false;

  if (connectionString) {
    if (connectionString.includes('sslmode=require') || connectionString.includes('ssl=true')) {
      return true;
    }
    if (
      !connectionString.includes('localhost') &&
      !connectionString.includes('127.0.0.1') &&
      !connectionString.includes('/cloudsql/')
    ) {
      return true;
    }
  }

  if (host && host.startsWith('/')) return false;
  return false;
}

function buildPoolConfig(): PoolConfig {
  const databaseUrl = (process.env['DATABASE_URL'] || '').trim();
  if (databaseUrl) {
    return {
      connectionString: databaseUrl,
      ssl: shouldUseSsl(databaseUrl) ? { rejectUnauthorized: false } : undefined,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 8000,
    };
  }

  const host = (process.env['SQL_HOST'] || '').trim() || 'localhost';
  const portRaw = Number(process.env['SQL_PORT'] || 5432);
  const port = Number.isFinite(portRaw) && portRaw > 0 ? portRaw : 5432;

  return {
    host,
    port,
    user: process.env['SQL_USER'],
    password: process.env['SQL_PASSWORD'],
    database: process.env['SQL_DB_NAME'],
    ssl: shouldUseSsl(undefined, host) ? { rejectUnauthorized: false } : undefined,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 8000,
  };
}

export function getPool(): Pool {
  if (!cachedPool) {
    cachedPool = new Pool(buildPoolConfig());
  }
  return cachedPool;
}

export async function checkDatabaseHealth(): Promise<{ connected: boolean; errorCode?: string }> {
  try {
    await getPool().query('SELECT 1');
    return { connected: true };
  } catch (error) {
    const code = (error as { code?: string })?.code || 'DB_UNREACHABLE';
    return { connected: false, errorCode: code };
  }
}

export const db = new Proxy({} as ReturnType<typeof drizzle<typeof schema>>, {
  get(_target, prop) {
    if (!cachedDb) {
      cachedDb = drizzle(getPool(), { schema });
    }
    const val = (cachedDb as unknown as Record<PropertyKey, unknown>)[prop];
    return typeof val === 'function' ? val.bind(cachedDb) : val;
  },
});
