import React from 'react';
import Link from 'next/link';
import { prisma } from '@/lib/db';
import { PortalHeader } from '@/components/layout/portal-header';
import { PortalFooter } from '@/components/layout/portal-footer';
import { EducationHubClient } from './education-hub-client';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Smart Polar Education Hub | AntherXH - NCPOR',
  description:
    'Empirical polar science curriculum, paleoclimatology lessons, interactive paleotemperature simulators, and downloadable classroom resources from the National Centre for Polar and Ocean Research.',
};

export default async function EducationPage() {
  // 1. Fetch lessons from database
  const lessons = await prisma.educationLesson.findMany({
    orderBy: { orderIndex: 'asc' },
  });

  // 2. Fetch quiz
  const quiz = await prisma.cryosphereQuiz.findFirst({
    include: {
      _count: { select: { questions: true, attempts: true } },
    },
  });

  // 3. Fetch glossary terms
  const glossaryTerms = await prisma.polarGlossaryTerm.findMany({
    orderBy: { orderIndex: 'asc' },
  });

  // 4. Fetch teacher resources
  const teacherResources = await prisma.teacherResource.findMany({
    orderBy: { createdAt: 'desc' },
  });

  // 5. Fetch telemetry for header strip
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
    <div className="min-h-screen bg-surface flex flex-col antialiased text-on-surface">
      <PortalHeader telemetry={headerTelemetry} />

      <main className="w-full pt-28 pb-20 flex-1">
        <EducationHubClient
          lessons={lessons}
          quiz={quiz}
          glossaryTerms={glossaryTerms}
          teacherResources={teacherResources}
        />
      </main>

      <PortalFooter />
    </div>
  );
}
