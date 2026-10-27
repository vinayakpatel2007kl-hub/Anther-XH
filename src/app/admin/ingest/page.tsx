import React from 'react';
import Link from 'next/link';
import { IngestClient } from './ingest-client';

export const dynamic = 'force-dynamic';

export default function AdminIngestPage() {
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
            <span className="text-primary font-bold">Batch Ingestion &amp; Upload</span>
          </div>

          <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2 py-0.5 rounded bg-inverse-surface text-inverse-on-surface text-[10px] font-bold uppercase tracking-wider border-l-2 border-tertiary-container">
                  CF-1.8 Engine • Multimodal Ingestion Pipeline
                </span>
                <span className="px-2 py-0.5 rounded bg-tertiary/10 text-tertiary text-[10px] font-bold">
                  Antarctic Treaty Art. III Principles (Demo)
                </span>
              </div>
              <h1 className="font-headline-lg text-2xl md:text-3xl font-serif text-on-surface font-semibold tracking-tight">
                Batch Ingest &amp; Specimen Telemetry Upload
              </h1>
              <p className="font-body-sm text-secondary text-xs md:text-sm mt-0.5 max-w-3xl leading-relaxed">
                Upload raw NetCDF-4 multidimensional arrays, CFA continuous flow spectroscopic logs, expedition PDF reports, and polar field photography for automated Gemini parsing and Treaty Article III data-sharing alignment checks (Demo Prototype).
              </p>
            </div>

            <Link
              href="/admin/review"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface-container-high hover:bg-surface-variant text-on-surface font-label-md text-xs font-bold transition-colors self-start xl:self-center"
            >
              <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
              <span>Go to AI Review Workspace</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Main Ingest Workspace */}
      <div className="max-w-[1520px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <IngestClient />
      </div>
    </div>
  );
}
