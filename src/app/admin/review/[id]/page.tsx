import React from 'react';
import Link from 'next/link';
import { prisma } from '@/lib/db';
import { DatasetStatus } from '@prisma/client';
import { ReviewWorkspace, ReviewItem } from '../review-workspace';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function AdminReviewDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const [targetDataset, pendingDatasets] = await Promise.all([
    prisma.dataset.findUnique({
      where: { id: params.id },
      include: { station: { select: { name: true } } },
    }),
    prisma.dataset.findMany({
      where: {
        status: { in: [DatasetStatus.IN_REVIEW, DatasetStatus.DRAFT] },
      },
      orderBy: { createdAt: 'desc' },
      include: { station: { select: { name: true } } },
    }),
  ]);

  if (!targetDataset) {
    notFound();
  }

  // Ensure targetDataset is in the queue list if it's already there or add it
  const allDatasets = [...pendingDatasets];
  if (!allDatasets.some((d) => d.id === targetDataset.id)) {
    allDatasets.unshift(targetDataset);
  }

  const formatted: ReviewItem[] = allDatasets.map((d) => ({
    id: d.id,
    title: d.title,
    slug: d.slug,
    archivalCode: d.archivalCode,
    doi: d.doi,
    resourceType: d.resourceType,
    category: d.category,
    region: d.region,
    clearanceTier: d.clearanceTier,
    status: d.status,
    fileFormat: d.fileFormat,
    fileSizeMb: d.fileSizeMb,
    downloadUrl: d.downloadUrl,
    technicalAbstract: d.technicalAbstract,
    publicSummary: d.publicSummary,
    hindiSummary: d.hindiSummary,
    tags: d.tags,
    createdAt: d.createdAt.toISOString(),
    stationName: d.station?.name,
    dataDisclaimer: d.dataDisclaimer,
  }));

  const isTargetFallback = Boolean(
    targetDataset.dataDisclaimer?.toLowerCase().includes('fallback') ||
    targetDataset.dataDisclaimer?.toLowerCase().includes('standby') ||
    targetDataset.dataDisclaimer?.toLowerCase().includes('ai unavailable') ||
    targetDataset.technicalAbstract?.includes('Automated parameter extraction is unavailable') ||
    targetDataset.technicalAbstract?.includes('acquired during NCPOR expedition operations')
  );

  return (
    <div className="w-full flex flex-col pb-16">
      {/* Top Header */}
      <section className="px-4 sm:px-6 lg:px-8 py-6 bg-surface-container-lowest border-b border-outline-variant/30 shadow-xs">
        <div className="max-w-[1520px] mx-auto flex flex-col gap-2">
          {/* Breadcrumb */}
          <div className="flex items-center gap-1.5 font-label-sm text-[11px] uppercase tracking-wider text-outline font-semibold">
            <Link href="/admin" className="hover:text-primary transition-colors">
              Admin Portal
            </Link>
            <span>/</span>
            <Link href="/admin/review" className="hover:text-primary transition-colors">
              AI Metadata Review
            </Link>
            <span>/</span>
            <span className="text-primary font-bold">{targetDataset.archivalCode}</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                    isTargetFallback
                      ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                      : 'bg-tertiary/10 text-tertiary'
                  }`}
                >
                  {isTargetFallback ? 'AI Unavailable • Fallback Active' : 'NCPOR LLM Core • Gemini Multimodal'}
                </span>
                <span className="text-secondary text-xs">• Focused Review Mode</span>
              </div>
              <h1 className="font-headline-lg text-2xl md:text-3xl font-serif text-on-surface font-semibold tracking-tight">
                Review: {targetDataset.title}
              </h1>
            </div>

            <Link
              href="/admin/review"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-label-md text-xs font-bold transition-colors self-start sm:self-center"
            >
              <span className="material-symbols-outlined text-[18px]">view_list</span>
              <span>All Pending Items</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Main Review Workspace */}
      <div className="max-w-[1520px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <ReviewWorkspace
          pendingDatasets={formatted}
          initialSelectedId={params.id}
        />
      </div>
    </div>
  );
}
