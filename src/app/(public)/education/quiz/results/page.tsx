import React from 'react';
import Link from 'next/link';
import { prisma } from '@/lib/db';
import { PortalHeader } from '@/components/layout/portal-header';
import { PortalFooter } from '@/components/layout/portal-footer';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Quiz Assessment Results & Certificate | AntherXH',
  description: 'View evaluated polar science assessment results and demo certificate.',
};

export default async function QuizResultsPage({
  searchParams,
}: {
  searchParams: { attemptId?: string; code?: string };
}) {
  const attempt = searchParams.attemptId
    ? await prisma.quizAttempt.findUnique({ where: { id: searchParams.attemptId } })
    : searchParams.code
    ? await prisma.quizAttempt.findUnique({ where: { certificateCode: searchParams.code } })
    : await prisma.quizAttempt.findFirst({ orderBy: { completedAt: 'desc' } });

  // Telemetry for header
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

  if (!attempt) {
    return (
      <div className="min-h-screen bg-surface flex flex-col text-on-surface">
        <PortalHeader telemetry={headerTelemetry} />
        <main className="max-w-2xl mx-auto px-6 py-32 text-center flex flex-col items-center gap-4">
          <span className="material-symbols-outlined text-4xl text-secondary">assignment_late</span>
          <h1 className="font-headline-lg text-2xl font-serif font-bold">No Assessment Attempt Found</h1>
          <p className="text-secondary text-sm">
            Please complete the 5-question comprehension assessment to generate your certificate.
          </p>
          <Link
            href="/education/quiz"
            className="px-6 py-3 rounded-xl bg-primary text-on-primary font-bold text-xs shadow-sm hover:bg-primary/90 transition-colors"
          >
            Launch Assessment
          </Link>
        </main>
        <PortalFooter />
      </div>
    );
  }

  const reviewItems = (attempt.answersJson as any[]) || [];

  return (
    <div className="min-h-screen bg-surface flex flex-col antialiased text-on-surface">
      <PortalHeader telemetry={headerTelemetry} />

      <main className="w-full pt-28 pb-20 flex-1 max-w-[1440px] mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin">
        <div className="flex flex-col gap-8">
          {/* Breadcrumb Bar */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-mono text-xs text-secondary">
            <Link href="/" className="hover:text-primary transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link href="/education" className="hover:text-primary transition-colors">
              Education
            </Link>
            <span>/</span>
            <Link href="/education/quiz" className="hover:text-primary transition-colors">
              Quiz
            </Link>
            <span>/</span>
            <span className="text-on-surface font-semibold">Assessment Results</span>
          </nav>

          {/* Top Banner */}
          <div className="p-6 md:p-8 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-tertiary" />
                <span className="font-mono text-xs uppercase tracking-widest text-primary font-bold">
                  Assessment Evaluation Outcome (Demo)
                </span>
              </div>
              <h1 className="font-headline-lg text-2xl md:text-3xl font-serif font-bold text-on-surface">
                Comprehension Assessment Record
              </h1>
              <p className="text-secondary text-xs md:text-sm font-mono">
                Candidate: <strong className="text-on-surface">{attempt.candidateName}</strong> | Code: {attempt.certificateCode}
              </p>
            </div>

            <div className="flex items-baseline gap-4 bg-surface-container-low p-4 rounded-xl border border-outline-variant/30">
              <div className="font-display-xl text-4xl font-serif font-bold text-primary">
                {attempt.scorePercent}%
              </div>
              <div className="flex flex-col">
                <span className="font-mono text-xs font-bold text-on-surface">
                  {attempt.passed ? 'PASS GRADE A' : 'REVIEW REQUIRED'}
                </span>
                <span className="text-[10px] text-secondary font-mono">
                  {attempt.totalQuestions} Questions Evaluated
                </span>
              </div>
            </div>
          </div>

          {/* Certificate Display Card */}
          <div className="bg-[#081d30] text-inverse-on-surface p-8 md:p-12 rounded-3xl border-4 border-primary/30 shadow-2xl flex flex-col items-center gap-6 text-center relative overflow-hidden">
            {/* Watermark Banner */}
            <div className="py-1.5 px-6 rounded-full bg-amber-400/20 border border-amber-300 text-amber-200 font-mono text-xs font-bold uppercase tracking-widest">
              Demo certificate, not an official NCPOR credential
            </div>

            <div className="flex flex-col gap-1 items-center">
              <span className="font-mono text-xs uppercase tracking-widest text-primary-fixed-dim">
                Government of India • Ministry of Earth Sciences
              </span>
              <h2 className="font-headline-lg text-2xl md:text-4xl font-serif font-bold text-white">
                National Centre for Polar and Ocean Research
              </h2>
              <span className="text-xs font-mono text-white/70">
                Headland Sada, Vasco da Gama, Goa 403804, India
              </span>
            </div>

            <div className="w-32 h-0.5 bg-primary-fixed" />

            <div className="flex flex-col gap-2 max-w-xl">
              <span className="font-mono text-xs uppercase tracking-wider text-white/60">
                Certificate of Polar Comprehension Awarded To:
              </span>
              <h3 className="font-display-xl text-3xl md:text-5xl font-serif font-bold text-[#72d2fa]">
                {attempt.candidateName}
              </h3>
              <p className="text-xs md:text-sm text-white/80 leading-relaxed mt-2">
                For demonstrating verified academic comprehension in ice core stratigraphy, firn densification physics, and oxygen isotope thermometry (δ¹⁸O / δD) with an evaluated score of <strong>{attempt.scorePercent}%</strong>.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full max-w-lg bg-white/5 border border-white/10 rounded-2xl p-4 font-mono text-xs text-white/80">
              <div>
                <span className="text-[10px] text-white/50 block">Certificate Code</span>
                <strong className="text-white">{attempt.certificateCode}</strong>
              </div>
              <div>
                <span className="text-[10px] text-white/50 block">Accuracy Grade</span>
                <strong className="text-[#3cddc7]">{attempt.scorePercent}% Grade A</strong>
              </div>
              <div>
                <span className="text-[10px] text-white/50 block">Evaluation Date</span>
                <strong className="text-white">
                  {new Date(attempt.completedAt).toLocaleDateString()}
                </strong>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/education"
                className="px-6 py-3 rounded-xl bg-surface-container text-on-surface text-xs font-bold hover:bg-surface-container-high transition-colors"
              >
                Back to Education Hub
              </Link>
              <Link
                href="/education/quiz"
                className="px-6 py-3 rounded-xl bg-primary-fixed-dim hover:bg-white text-on-primary-fixed text-xs font-bold transition-colors"
              >
                Retake Assessment
              </Link>
            </div>
          </div>
        </div>
      </main>

      <PortalFooter />
    </div>
  );
}
