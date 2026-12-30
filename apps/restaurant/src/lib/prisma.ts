import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient(): PrismaClient {
  const connStr = process.env.DATABASE_URL;
  const isLocal =
    !connStr ||
    connStr.includes('localhost') ||
    connStr.includes('127.0.0.1');
  const isSslDisabled = connStr?.includes('sslmode=disable');

  const pool = new Pool({
    connectionString: connStr,
    max: 5,
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 10000,
    ssl: isLocal || isSslDisabled ? undefined : { rejectUnauthorized: false },
  });

  const adapter = new PrismaPg(pool as any);

  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export default prisma;
