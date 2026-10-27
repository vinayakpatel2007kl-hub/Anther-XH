import React from 'react';
import { prisma } from '@/lib/db';
import { PortalHeader } from '@/components/layout/portal-header';
import { PortalFooter } from '@/components/layout/portal-footer';
import { CryoHubClient, CryoDatasetItem } from './cryo-hub-client';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Cryosphere Data Hub | Real-Time Polar Observational Stream | AntherXH',
  description:
    'Mobile-optimized real-time in situ sensor telemetry, high-latitude moorings, and cryospheric observation packages from Bharati, Maitri, and Himadri stations.',
};

export default async function CryoDataHubPage() {
  // Fetch live telemetry for header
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

  // Fetch published datasets for cryo hub stream
  const datasets = await prisma.dataset.findMany({
    where: { status: 'PUBLISHED' },
    select: {
      id: true,
      title: true,
      slug: true,
      doi: true,
      archivalCode: true,
      region: true,
      category: true,
      clearanceTier: true,
      fileFormat: true,
      fileSizeMb: true,
      publishedDate: true,
      technicalAbstract: true,
      tags: true,
    },
    orderBy: { publishedDate: 'desc' },
    take: 30,
  });

  const formattedDatasets: CryoDatasetItem[] = datasets.map((d) => ({
    id: d.id,
    title: d.title,
    slug: d.slug,
    doi: d.doi,
    archivalCode: d.archivalCode,
    region: d.region as any,
    category: d.category,
    clearanceTier: d.clearanceTier,
    fileFormat: d.fileFormat,
    fileSizeMb: d.fileSizeMb,
    publishedDate: d.publishedDate?.toISOString() || null,
    technicalAbstract: d.technicalAbstract,
    tags: d.tags || [],
  }));

  return (
    <div className="min-h-screen bg-background flex flex-col antialiased text-on-surface">
      <PortalHeader telemetry={headerTelemetry} />

      <main className="w-full pt-28 pb-16 flex-1">
        <CryoHubClient initialDatasets={formattedDatasets} telemetry={headerTelemetry} />
      </main>

      <PortalFooter />
    </div>
  );
}
