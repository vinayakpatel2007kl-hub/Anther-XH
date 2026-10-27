import React from 'react';
import { prisma } from '@/lib/db';
import { PortalHeader } from '@/components/layout/portal-header';
import { PortalFooter } from '@/components/layout/portal-footer';
import { RegisterClient } from './register-client';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Researcher Registration & Clearance Portal | AntherXH',
  description:
    'Institutional researcher clearance onboarding portal for access to Indian Antarctic, Arctic, and Southern Ocean cryospheric repositories.',
};

export default async function RegisterPage() {
  // Fetch live telemetry for portal header ticker
  const liveReadings = await prisma.telemetryReading.findMany({
    distinct: ['stationId'],
    orderBy: { timestamp: 'desc' },
    include: { station: true },
    take: 5,
  });

  const headerTelemetry = liveReadings.map((r) => ({
    name: r.station.name.toUpperCase().replace(' STATION', ''),
    temp: `${r.temperatureCelsius.toFixed(1)}°C`,
    wind: r.windSpeedKnots > 0 ? `${r.windSpeedKnots.toFixed(0)} kt ${r.windDirection}` : undefined,
    note: r.windSpeedKnots === 0 ? r.windDirection : undefined,
  }));

  return (
    <div className="min-h-screen bg-background flex flex-col antialiased text-on-surface">
      <PortalHeader telemetry={headerTelemetry} />

      <main className="w-full pt-28 pb-16 flex-1">
        <RegisterClient />
      </main>

      <PortalFooter />
    </div>
  );
}
