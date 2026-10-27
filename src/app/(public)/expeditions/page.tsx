import React from 'react';
import { prisma } from '@/lib/db';
import { PortalHeader } from '@/components/layout/portal-header';
import { PortalFooter } from '@/components/layout/portal-footer';
import { ExpeditionsClient, ExpeditionItem } from './expeditions-client';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Polar Expeditions Directory & Spatial Operations | AntherXH',
  description:
    'Coordinated polar, oceanic, and glaciological missions conducted by NCPOR across Antarctica, the Arctic, the Southern Ocean, and the Himalayas.',
};

export default async function ExpeditionsPage() {
  const expeditionsData = await prisma.expedition.findMany({
    include: {
      datasets: {
        select: { id: true, title: true, slug: true },
      },
      dispatches: {
        select: { id: true, title: true, slug: true },
      },
    },
    orderBy: { departureDate: 'desc' },
  });

  // Header telemetry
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

  const formattedExpeditions: ExpeditionItem[] = expeditionsData.map((e) => ({
    id: e.id,
    code: e.code,
    title: e.title,
    season: e.season,
    region: e.region as any,
    leadScientist: e.leadScientist,
    leadOrcid: e.leadOrcid,
    vesselName: e.vesselName,
    departurePort: e.departurePort,
    arrivalPort: e.arrivalPort,
    departureDate: e.departureDate,
    returnDate: e.returnDate,
    isCompleted: e.isCompleted,
    recoveredCoresCount: e.recoveredCoresCount,
    dataPayloadGb: e.dataPayloadGb,
    waypointsJson: (e.waypointsJson as any) || [],
    summary: e.summary,
    dataDisclaimer: e.dataDisclaimer,
    datasets: e.datasets,
    dispatches: e.dispatches,
  }));

  return (
    <div className="min-h-screen bg-surface flex flex-col antialiased text-on-surface">
      <PortalHeader telemetry={headerTelemetry} />

      <main className="w-full pt-28 pb-20 flex-1">
        <ExpeditionsClient expeditions={formattedExpeditions} />
      </main>

      <PortalFooter />
    </div>
  );
}
