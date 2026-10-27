import React from 'react';
import Link from 'next/link';
import { prisma } from '@/lib/db';
import { DatasetStatus } from '@prisma/client';
import { ReviewWorkspace, ReviewItem } from './review-workspace';

export const dynamic = 'force-dynamic';

export default async function AdminReviewPage({
  searchParams,
}: {
  searchParams?: { id?: string };
}) {
  const pendingDatasets = await prisma.dataset.findMany({
    where: {
      status: { in: [DatasetStatus.IN_REVIEW, DatasetStatus.DRAFT] },
    },
    orderBy: { createdAt: 'desc' },
    include: {
      station: { select: { name: true } },
    },
  });

  const formatted: ReviewItem[] = pendingDatasets.map((d) => ({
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
            <span>Curatorial Operations</span>
            <span>/</span>
            <span className="text-primary font-bold">AI Metadata Review</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2 py-0.5 rounded bg-tertiary/10 text-tertiary text-[10px] font-bold uppercase tracking-wider">
                  NCPOR LLM Core • Gemini Multimodal
                </span>
                <span className="text-secondary text-xs">
                  • {formatted.length} {formatted.length === 1 ? 'item' : 'items'} in queue
                </span>
              </div>
              <h1 className="font-headline-lg text-2xl md:text-3xl font-serif text-on-surface font-semibold tracking-tight">
                AI Metadata Extraction &amp; Editorial Clearance
              </h1>
              <p className="font-body-sm text-secondary text-xs md:text-sm mt-0.5 max-w-3xl leading-relaxed">
                Review and refine AI-synthesized titles, scientific abstracts, public outreach summaries, geospatial bounds, and taxonomy tags before committing to the repository.
              </p>
            </div>

            <Link
              href="/admin/ingest"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary hover:bg-primary/95 text-on-primary font-label-md text-xs font-bold shadow-xs transition-all self-start sm:self-center"
            >
              <span className="material-symbols-outlined text-[18px]">cloud_upload</span>
              <span>Upload More Files</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Main Review Workspace */}
      <div className="max-w-[1520px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <ReviewWorkspace
          pendingDatasets={formatted}
          initialSelectedId={searchParams?.id}
        />
      </div>
    </div>
  );
}
