import React from 'react';
import { prisma } from '@/lib/db';
import { PortalHeader } from '@/components/layout/portal-header';
import { PortalFooter } from '@/components/layout/portal-footer';
import { StationsClient, StationItem } from './stations-client';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Polar Research Stations & Satellite Telemetry Hub | AntherXH',
  description:
    'Real-time automated telemetry, meteorological feeds, and environmental timeseries from India’s polar research facilities in Antarctica, the Arctic, and the Himalayas.',
};

export default async function StationsPage() {
  const stationsData = await prisma.polarStation.findMany({
    include: {
      telemetryReadings: {
        orderBy: { timestamp: 'asc' },
        take: 20,
      },
      datasets: {
        select: { id: true, title: true, slug: true, category: true },
        take: 5,
      },
    },
    orderBy: { establishedYear: 'asc' },
  });

  // Latest readings for portal header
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

  const formattedStations: StationItem[] = stationsData.map((st) => ({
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
