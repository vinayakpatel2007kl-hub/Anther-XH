import React from 'react';
import { prisma } from '@/lib/db';
import { PortalHeader } from '@/components/layout/portal-header';
import { PortalFooter } from '@/components/layout/portal-footer';
import { CryosphereQuizClient } from './quiz-client';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Polar Science Comprehension Quiz | AntherXH',
  description:
    'Test your understanding of ice core isotopic ratios, firn densification physics, and Antarctic treaties across 5 evaluation strata to earn your Demo Certificate of Polar Comprehension.',
};

export default async function QuizPage() {
  const quiz = await prisma.cryosphereQuiz.findUnique({
    where: { slug: 'polar-science-comprehension-quiz' },
    include: {
      questions: { orderBy: { orderIndex: 'asc' } },
    },
  });

  // Fetch telemetry for header strip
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

  const questions = (quiz?.questions || []).map((q) => ({
    id: q.id,
    questionText: q.questionText,
    explanation: q.explanation,
    options: q.optionsJson as string[],
    correctOptionIndex: q.correctOptionIndex,
    orderIndex: q.orderIndex,
  }));

  return (
    <div className="min-h-screen bg-surface flex flex-col antialiased text-on-surface">
      <PortalHeader telemetry={headerTelemetry} />

      <main className="w-full pt-28 pb-20 flex-1">
        <CryosphereQuizClient
          quizId={quiz?.id || ''}
          quizTitle={quiz?.title || 'Polar Science Comprehension Quiz'}
          questions={questions}
          passingScorePercent={quiz?.passingScorePercent || 75}
        />
      </main>

      <PortalFooter />
    </div>
  );
}
