import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const startTime = Date.now();
  let dbStatus = 'disconnected';
  let dbLatencyMs = 0;

  try {
    const dbPingStart = Date.now();
    await prisma.$queryRawUnsafe('SELECT 1;');
    dbLatencyMs = Date.now() - dbPingStart;
    dbStatus = 'connected';
  } catch (err: any) {
    dbStatus = `error: ${err?.message || 'DB unreachable'}`;
  }

  const isHealthy = dbStatus === 'connected';

  const healthPayload = {
    status: isHealthy ? 'healthy' : 'degraded',
    service: 'antherxh-polar-portal',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    responseTimeMs: Date.now() - startTime,
    database: {
      status: dbStatus,
      latencyMs: dbLatencyMs,
    },
    governance: {
      framework: 'Antarctic Treaty Article III §1(c) (Design Goal / Demo)',
      node: 'Open Polar Data Demo Prototype (SIH 2026 PS 26063)',
    },
  };

  return NextResponse.json(healthPayload, {
    status: isHealthy ? 200 : 503,
    headers: {
      'Cache-Control': 'no-store, no-cache, must-revalidate',
    },
  });
}
