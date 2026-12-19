import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.ts';

let cachedPool: Pool | null = null;
let cachedDb: ReturnType<typeof drizzle<typeof schema>> | null = null;

function getPool(): Pool {
  if (!cachedPool) {
    cachedPool = new Pool({
      host: process.env['SQL_HOST'],
      user: process.env['SQL_USER'],
      password: process.env['SQL_PASSWORD'],
      database: process.env['SQL_DB_NAME'],
      max: 10,
      idleTimeoutMillis: 30000,
    });
  }
  return cachedPool;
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
