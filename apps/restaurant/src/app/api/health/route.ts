import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({
      ok: true,
      module: 'restaurant-management',
      db: 'connected',
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        module: 'restaurant-management',
        db: 'error',
        error: error instanceof Error ? error.message : 'Database connection failed',
      },
      { status: 500 }
    );
  }
}
