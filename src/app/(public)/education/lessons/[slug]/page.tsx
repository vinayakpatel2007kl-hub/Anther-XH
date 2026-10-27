import React from 'react';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { PortalHeader } from '@/components/layout/portal-header';
import { PortalFooter } from '@/components/layout/portal-footer';
import { LessonDetailClient } from './lesson-detail-client';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const lesson = await prisma.educationLesson.findUnique({
    where: { slug: params.slug },
    select: { title: true, summary: true },
  });

  if (!lesson) {
    return { title: 'Lesson Not Found | AntherXH' };
  }

  return {
    title: `${lesson.title} | AntherXH Polar Education`,
    description: lesson.summary,
  };
}

export default async function LessonPage({ params }: { params: { slug: string } }) {
  const lesson = await prisma.educationLesson.findUnique({
    where: { slug: params.slug },
  });

  if (!lesson) {
    notFound();
  }

  // Get next lesson if available
  const nextLesson = await prisma.educationLesson.findFirst({
    where: { orderIndex: { gt: lesson.orderIndex } },
    orderBy: { orderIndex: 'asc' },
    select: { title: true, slug: true, moduleNumber: true },
  });

  // Get active specimen dataset
  const activeDataset = await prisma.dataset.findFirst({
    where: { category: 'ICE_CORES' },
    include: {
      boreholeProfile: true,
      station: true,
    },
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

  return (
    <div className="min-h-screen bg-surface flex flex-col antialiased text-on-surface">
      <PortalHeader telemetry={headerTelemetry} />

      <main className="w-full pt-28 pb-20 flex-1">
        <LessonDetailClient
          lesson={lesson}
          nextLesson={nextLesson}
          activeDataset={activeDataset}
        />
      </main>

      <PortalFooter />
    </div>
  );
}
