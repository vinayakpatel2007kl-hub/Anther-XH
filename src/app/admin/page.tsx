import React from 'react';
import Link from 'next/link';
import { prisma } from '@/lib/db';
import { DatasetStatus, ResourceType } from '@prisma/client';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  // Query real database records
  const [
    totalResources,
    pendingReviewsCount,
    draftsWaitingCount,
    totalCitations,
    topResources,
    pendingReviewItems,
    regionStats,
    typeStats,
  ] = await Promise.all([
    prisma.dataset.count(),
    prisma.dataset.count({
      where: {
        status: { in: [DatasetStatus.DRAFT, DatasetStatus.IN_REVIEW] },
      },
    }),
    prisma.contentDraft.count({
      where: {
        status: 'DRAFT',
      },
    }),
    prisma.dataset.aggregate({
      _sum: {
        citationCount: true,
        downloadCount: true,
      },
    }),
    prisma.dataset.findMany({
      take: 5,
      orderBy: { citationCount: 'desc' },
      include: {
        station: { select: { name: true } },
        expedition: { select: { code: true } },
      },
    }),
    prisma.dataset.findMany({
      where: {
        status: { in: [DatasetStatus.DRAFT, DatasetStatus.IN_REVIEW] },
      },
      take: 4,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.dataset.groupBy({
      by: ['region'],
      _count: { id: true },
    }),
    prisma.dataset.groupBy({
      by: ['resourceType'],
      _count: { id: true },
    }),
  ]);

  const totalDownloads = totalCitations._sum.downloadCount || 0;
  const totalCites = totalCitations._sum.citationCount || 0;

  return (
    <div className="w-full flex flex-col pb-16">
      {/* Top Command Context Bar */}
      <section className="px-4 sm:px-6 lg:px-8 py-6 bg-surface-container-lowest border-b border-outline-variant/30 shadow-xs">
        <div className="max-w-[1520px] mx-auto flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Institutional Breadcrumb & Title */}
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-1.5 font-label-sm text-[11px] uppercase tracking-wider text-outline font-semibold">
                <span>Admin Portal</span>
                <span>/</span>
                <span>Central Operations</span>
                <span>/</span>
                <span className="text-primary font-bold">Curatorial Overview</span>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-headline-lg text-2xl md:text-3xl font-serif text-on-surface font-semibold tracking-tight">
                  Curatorial Operations &amp; Repository Control
                </h1>
                <span className="px-2.5 py-0.5 rounded-lg bg-tertiary/10 text-tertiary font-label-sm text-[11px] uppercase font-bold">
                  SCAR-Aligned Demo Node · Art. III
                </span>
              </div>
              <p className="font-body-sm text-secondary max-w-3xl text-xs md:text-sm">
                Supervisory telemetry, automated NetCDF ingestion pipelines, expedition specimen sync, and Antarctic Treaty Art. III demo audits.
              </p>
            </div>

            {/* Action Cluster */}
            <div className="flex items-center gap-2 flex-wrap">
              <Link
                href="/admin/resources"
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface font-label-md text-xs font-semibold transition-colors border border-outline-variant/30"
              >
                <span className="material-symbols-outlined text-[18px] text-outline">database</span>
                <span>Manage Resources</span>
              </Link>

              <Link
                href="/admin/review"
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface-container-low hover:bg-surface-container text-primary font-label-md text-xs font-semibold transition-colors border border-outline-variant/30"
              >
                <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
                <span>AI Review ({pendingReviewsCount})</span>
              </Link>

              <Link
                href="/admin/ingest"
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary hover:bg-primary/95 text-on-primary font-label-md text-xs font-bold shadow-sm transition-all"
              >
                <span className="material-symbols-outlined text-[18px]">cloud_upload</span>
                <span>Ingest New Batch</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Main Body */}
      <div className="max-w-[1520px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8">
        {/* ========================================================= */}
        {/* SECTION 1: CORE OPERATIONAL STAT CARDS (4-col Grid)       */}
        {/* ========================================================= */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Total Cataloged Resources */}
          <div className="p-5 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs flex flex-col justify-between">
            <div className="flex items-start justify-between">
              <div className="flex flex-col">
                <span className="font-label-sm text-[11px] uppercase text-outline tracking-wider font-semibold">
                  Cataloged Polar Resources
                </span>
                <span className="font-headline-md text-3xl font-bold text-on-surface mt-1">
                  {totalResources}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
                <span className="material-symbols-outlined text-[22px]">database</span>
              </div>
            </div>
            <div className="flex items-center gap-2 mt-4 pt-3 border-t border-outline-variant/20 text-xs text-secondary font-data-tabular">
              <span className="px-1.5 py-0.5 rounded bg-tertiary/10 text-tertiary font-bold text-[10px]">
                Active
              </span>
              <span>{totalDownloads} total downloads logged</span>
            </div>
          </div>

          {/* Card 2: Pending AI Reviews */}
          <div className="p-5 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs flex flex-col justify-between">
            <div className="flex items-start justify-between">
              <div className="flex flex-col">
                <span className="font-label-sm text-[11px] uppercase text-outline tracking-wider font-semibold">
                  Pending AI Metadata Reviews
                </span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="font-headline-md text-3xl font-bold text-primary">
                    {pendingReviewsCount}
                  </span>
                  <span className="text-xs text-secondary font-data-tabular">
                    {pendingReviewsCount === 1 ? 'item' : 'items'}
                  </span>
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-surface-container-high text-primary">
                <span className="material-symbols-outlined text-[22px]">auto_awesome</span>
              </div>
            </div>
            <div className="flex items-center justify-between mt-4 pt-3 border-t border-outline-variant/20 text-xs">
              <Link
                href="/admin/review"
                className="text-primary hover:underline font-semibold flex items-center gap-1"
              >
                <span>Curate queue</span>
                <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
              </Link>
              <span className="text-outline text-[11px]">Ready for clearance</span>
            </div>
          </div>

          {/* Card 3: Content Drafts Waiting */}
          <div className="p-5 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs flex flex-col justify-between">
            <div className="flex items-start justify-between">
              <div className="flex flex-col">
                <span className="font-label-sm text-[11px] uppercase text-outline tracking-wider font-semibold">
                  Drafts in Content Engine
                </span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="font-headline-md text-3xl font-bold text-[#F5A524]">
                    {draftsWaitingCount}
                  </span>
                  <span className="text-xs text-secondary font-data-tabular">
                    {draftsWaitingCount === 1 ? 'draft' : 'drafts'}
                  </span>
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-[#F5A524]/10 text-[#9a5c00]">
                <span className="material-symbols-outlined text-[22px]">auto_stories</span>
              </div>
            </div>
            <div className="flex items-center gap-2 mt-4 pt-3 border-t border-outline-variant/20 text-xs text-secondary">
              <span className="px-1.5 py-0.5 rounded bg-surface-container-high text-on-surface-variant font-bold text-[10px]">
                Multi-Platform
              </span>
              <span>Twitter, LinkedIn, Blog dispatches</span>
            </div>
          </div>

          {/* Card 4: Treaty Compliance */}
          <div className="p-5 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs flex flex-col justify-between">
            <div className="flex items-start justify-between">
              <div className="flex flex-col">
                <span className="font-label-sm text-[11px] uppercase text-outline tracking-wider font-semibold">
                  Treaty Art. III Principles (Demo)
                </span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="font-headline-md text-3xl font-bold text-tertiary">
                    100%
                  </span>
                  <span className="font-label-sm text-[10px] text-tertiary font-bold uppercase">
                    Demo Active
                  </span>
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-tertiary/10 text-tertiary">
                <span className="material-symbols-outlined text-[22px]">shield</span>
              </div>
            </div>
            <div className="flex items-center justify-between mt-4 pt-3 border-t border-outline-variant/20 text-xs text-secondary font-data-tabular">
              <span>{totalCites} cumulative citations</span>
              <span className="text-primary font-semibold">SCAR Demo Node 43</span>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* SECTION 2: POLAR DISTRIBUTION & UPLOADS OVER TIME         */}
        {/* ========================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Polar Regional Breakdown */}
          <div className="p-6 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs flex flex-col gap-4">
            <div className="flex items-center justify-between pb-2 border-b border-outline-variant/20">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px]">explore</span>
                <h3 className="font-headline-sm text-base font-serif font-semibold text-on-surface">
                  Polar Regional Distribution
                </h3>
              </div>
              <span className="text-xs text-outline font-data-tabular">In-Situ Sectors</span>
            </div>

            <div className="flex flex-col gap-3">
              {regionStats.map((r) => {
                const count = r._count.id;
                const percent = totalResources > 0 ? Math.round((count / totalResources) * 100) : 0;
                return (
                  <div key={r.region} className="flex flex-col gap-1 text-xs font-data-tabular">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-on-surface">
                        {r.region.replace('_', ' ')}
                      </span>
                      <span className="text-secondary">
                        {count} {count === 1 ? 'item' : 'items'} ({percent}%)
                      </span>
                    </div>
                    <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-primary h-full rounded-full transition-all duration-500"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Center: Ingested Payloads by Type */}
          <div className="p-6 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs flex flex-col gap-4">
            <div className="flex items-center justify-between pb-2 border-b border-outline-variant/20">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px]">layers</span>
                <h3 className="font-headline-sm text-base font-serif font-semibold text-on-surface">
                  Payload Type Breakdown
                </h3>
              </div>
              <span className="text-xs text-outline font-data-tabular">Archival Types</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {typeStats.map((t) => (
                <div
                  key={t.resourceType}
                  className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/20 flex flex-col gap-1 font-data-tabular"
                >
                  <span className="text-[10px] uppercase font-bold text-outline">
                    {t.resourceType}
                  </span>
                  <span className="text-xl font-bold text-on-surface">
                    {t._count.id}
                  </span>
                  <span className="text-[11px] text-secondary">
                    {t._count.id === 1 ? 'item' : 'items'} cataloged
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Quick Action Launchpad */}
          <div className="p-6 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs flex flex-col justify-between">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between pb-2 border-b border-outline-variant/20">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[20px]">bolt</span>
                  <h3 className="font-headline-sm text-base font-serif font-semibold text-on-surface">
                    Curatorial Quick Tasks
                  </h3>
                </div>
              </div>
              <p className="font-body-sm text-secondary text-xs">
                Direct entry points for ingestion pipelines, metadata validation, and treaty audits.
              </p>
            </div>

            <div className="flex flex-col gap-2.5 mt-4">
              <Link
                href="/admin/ingest"
                className="p-3 rounded-xl bg-primary/10 hover:bg-primary/15 text-primary text-xs font-semibold flex items-center justify-between transition-colors border border-primary/20"
              >
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px]">cloud_upload</span>
                  <span>Ingest New Dataset or Report</span>
                </div>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </Link>

              <Link
                href="/admin/review"
                className="p-3 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface text-xs font-semibold flex items-center justify-between transition-colors border border-outline-variant/30"
              >
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
                  <span>Review Pending AI Metadata</span>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed text-[10px] font-bold">
                  {pendingReviewsCount}
                </span>
              </Link>

              <Link
                href="/admin/resources"
                className="p-3 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface text-xs font-semibold flex items-center justify-between transition-colors border border-outline-variant/30"
              >
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px]">table_rows</span>
                  <span>Explore All Resources Table</span>
                </div>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </Link>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* SECTION 3: TOP CATALOGED RESOURCES TABLE                  */}
        {/* ========================================================= */}
        <div className="p-6 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-outline-variant/20">
            <div>
              <h3 className="font-headline-sm text-lg font-serif font-semibold text-on-surface">
                Top Polar Resources by Impact &amp; Citations
              </h3>
              <p className="font-body-sm text-secondary text-xs mt-0.5">
                Peer-reviewed datasets, continuous flow isotopic records, and oceanographic moorings with highest research engagement.
              </p>
            </div>
            <Link
              href="/admin/resources"
              className="text-primary hover:underline font-semibold text-xs flex items-center gap-1"
            >
              <span>View full inventory ({totalResources})</span>
              <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-data-tabular">
              <thead>
                <tr className="border-b border-outline-variant/30 text-outline uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-3">Archival Code &amp; Title</th>
                  <th className="py-3 px-3">Type</th>
                  <th className="py-3 px-3">Origin Station / Voyage</th>
                  <th className="py-3 px-3">Clearance</th>
                  <th className="py-3 px-3">Citations</th>
                  <th className="py-3 px-3">Downloads</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/20">
                {topResources.map((item) => (
                  <tr key={item.id} className="hover:bg-surface-container-low transition-colors">
                    <td className="py-3 px-3 max-w-sm">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[11px] font-mono text-outline">{item.archivalCode}</span>
                        <Link
                          href={`/repository/${item.slug}`}
                          className="font-semibold text-on-surface hover:text-primary transition-colors line-clamp-1"
                        >
                          {item.title}
                        </Link>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-[#0B1F33] text-on-primary border-l-2 border-tertiary-container">
                        {item.resourceType}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-secondary">
                      {item.station?.name || item.expedition?.code || 'Larsemann Hills'}
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-surface-container text-on-surface-variant">
                        {item.clearanceTier.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-semibold text-on-surface">
                      {item.citationCount}
                    </td>
                    <td className="py-3 px-3 text-secondary">
                      {item.downloadCount}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <Link
                        href={`/repository/${item.slug}`}
                        className="px-2.5 py-1 rounded bg-surface-container hover:bg-surface-container-high text-primary font-semibold text-[11px] inline-flex items-center gap-1 transition-colors"
                      >
                        <span>Inspect</span>
                        <span className="material-symbols-outlined text-[13px]">open_in_new</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ========================================================= */}
        {/* SECTION 4: RECENT PENDING INGESTIONS QUEUE PREVIEW        */}
        {/* ========================================================= */}
        {pendingReviewItems.length > 0 && (
          <div className="p-6 rounded-2xl bg-surface-container-lowest border border-primary/20 shadow-xs flex flex-col gap-4">
            <div className="flex items-center justify-between pb-2 border-b border-outline-variant/20">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary animate-ping" />
                <h3 className="font-headline-sm text-base font-serif font-semibold text-on-surface">
                  Pending AI Metadata Review Queue
                </h3>
              </div>
              <Link
                href="/admin/review"
                className="text-xs text-primary font-bold hover:underline"
              >
                Go to Review Workspace →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {pendingReviewItems.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/30 flex flex-col justify-between gap-3"
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono text-outline">{item.archivalCode}</span>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#F5A524]/20 text-[#9a5c00]">
                        {item.status}
                      </span>
                    </div>
                    <h4 className="font-headline-sm text-sm font-semibold text-on-surface line-clamp-2 mt-1">
                      {item.title}
                    </h4>
                    <p className="font-body-sm text-secondary text-xs line-clamp-2 mt-1">
                      {item.publicSummary}
                    </p>
                  </div>
                  <Link
                    href={`/admin/review/${item.id}`}
                    className="w-full py-1.5 px-3 rounded-lg bg-primary hover:bg-primary/95 text-on-primary font-label-sm text-xs font-bold text-center transition-all shadow-xs"
                  >
                    Review &amp; Clear Metadata
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
