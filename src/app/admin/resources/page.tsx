import React from 'react';
import Link from 'next/link';
import { prisma } from '@/lib/db';
import { ResourcesTable } from './resources-table';

export const dynamic = 'force-dynamic';

export default async function AdminResourcesPage() {
  const datasets = await prisma.dataset.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      station: { select: { name: true } },
      expedition: { select: { code: true } },
    },
  });

  const formattedDatasets = datasets.map((d) => ({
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
    citationCount: d.citationCount,
    downloadCount: d.downloadCount,
    createdAt: d.createdAt.toISOString(),
    publicSummary: d.publicSummary,
    technicalAbstract: d.technicalAbstract,
    stationName: d.station?.name,
    expeditionCode: d.expedition?.code,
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
            <span className="text-primary font-bold">Data Repositories</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="font-headline-lg text-2xl md:text-3xl font-serif text-on-surface font-semibold tracking-tight">
                Polar Scientific Resource Catalog
              </h1>
              <p className="font-body-sm text-secondary text-xs md:text-sm mt-0.5">
                Manage, curate, update clearance tiers, and govern lifecycle states for all NetCDF arrays, publications, borehole logs, and expedition dispatches.
              </p>
            </div>

            <Link
              href="/admin/ingest"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary hover:bg-primary/95 text-on-primary font-label-md text-xs font-bold shadow-xs transition-all self-start sm:self-center"
            >
              <span className="material-symbols-outlined text-[18px]">cloud_upload</span>
              <span>Ingest New File</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Main Table Content */}
      <div className="max-w-[1520px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <ResourcesTable initialDatasets={formattedDatasets} />
      </div>
    </div>
  );
}
