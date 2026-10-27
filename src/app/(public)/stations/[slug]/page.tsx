import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { PortalHeader } from '@/components/layout/portal-header';
import { PortalFooter } from '@/components/layout/portal-footer';
import { StationsClient, StationItem } from '../stations-client';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const station = await prisma.polarStation.findUnique({
    where: { slug: params.slug },
    select: { name: true, description: true },
  });

  if (!station) {
    return { title: 'Station Not Found | AntherXH' };
  }

  return {
    title: `${station.name} In-Situ Telemetry | AntherXH`,
    description: station.description,
  };
}

export default async function StationDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const allStations = await prisma.polarStation.findMany({
    include: {
      telemetryReadings: {
        orderBy: { timestamp: 'asc' },
        take: 20,
      },
      datasets: {
        select: { id: true, title: true, slug: true, category: true },
      },
    },
    orderBy: { establishedYear: 'asc' },
  });

  const activeStation = allStations.find((s) => s.slug === params.slug);

  if (!activeStation) {
    notFound();
  }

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

  const formattedStations: StationItem[] = allStations.map((st) => ({
    id: st.id,
    name: st.name,
    slug: st.slug,
    region: st.region as any,
    latitude: st.latitude,
    longitude: st.longitude,
    elevationMeters: st.elevationMeters,
    establishedYear: st.establishedYear,
    description: st.description,
    isOperational: st.isOperational,
    dataDisclaimer: st.dataDisclaimer,
    datasets: st.datasets,
    readings: st.telemetryReadings.map((r) => ({
      id: r.id,
      timestamp: r.timestamp.toISOString(),
      temperatureCelsius: r.temperatureCelsius,
      windSpeedKnots: r.windSpeedKnots,
      windDirection: r.windDirection,
      relativeHumidity: r.relativeHumidity,
      pressureHpa: r.pressureHpa,
      solarRadiationWm2: r.solarRadiationWm2,
      uplinkPipe: r.uplinkPipe,
      uplinkHealth: r.uplinkHealth,
      disclaimerNote: r.disclaimerNote,
      rawTelemetryJson: (r.rawTelemetryJson as any) || {},
    })),
  }));

  return (
    <div className="min-h-screen bg-surface flex flex-col antialiased text-on-surface">
      <PortalHeader telemetry={headerTelemetry} />

      <main className="w-full pt-28 pb-20 flex-1">
        <StationsClient stations={formattedStations} />
      </main>

      <PortalFooter />
    </div>
  );
}
