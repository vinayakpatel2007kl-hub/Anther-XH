import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { PortalHeader } from '@/components/layout/portal-header';
import { PortalFooter } from '@/components/layout/portal-footer';
import { auth } from '@/lib/auth';
import { StratigraphyInspector } from '@/components/repository/stratigraphy-inspector';
import { AliquotRequestModal } from '@/components/repository/aliquot-request-modal';
import { CitationModal } from '@/components/repository/citation-modal';
import { AccessControlDownload } from '@/components/repository/access-control-download';
import { formatFileSize } from '@/lib/format';

interface ResourceDetailPageProps {
  params: {
    slug: string;
  };
}

export const dynamic = 'force-dynamic';

export default async function ResourceDetailPage({ params }: ResourceDetailPageProps) {
  const session = await auth();
  const dataset = await prisma.dataset.findUnique({
    where: { slug: params.slug },
    include: {
      station: true,
      expedition: true,
      curator: true,
      boreholeProfile: true,
      aliquots: {
        orderBy: { depthStartMeters: 'asc' },
      },
    },
  });

  if (!dataset) {
    notFound();
  }

  // Fallback strata layers if borehole is present
  const defaultLayers = [
    { depth: 10.5, ageBp: 280, d18O: -31.2, dD: -248.5, ch4Ppb: 1780, dustPpm: 0.08, notes: 'Little Ice Age termination horizon' },
    { depth: 45.2, ageBp: 1250, d18O: -33.4, dD: -261.0, ch4Ppb: 740, dustPpm: 0.11, notes: 'Medieval Warm Anomaly firn-ice boundary' },
    { depth: 74.2, ageBp: 2150, d18O: -34.8, dD: -270.2, ch4Ppb: 710, dustPpm: 0.15, notes: 'Roman Warm Period dust inflection layer' },
    { depth: 130.0, ageBp: 4200, d18O: -36.1, dD: -281.5, ch4Ppb: 690, dustPpm: 0.18, notes: '4.2 ka megadrought mid-Holocene marker' },
    { depth: 210.4, ageBp: 6500, d18O: -37.5, dD: -292.0, ch4Ppb: 660, dustPpm: 0.22, notes: 'Holocene Climate Optimum dense blue ice' },
    { depth: 284.6, ageBp: 8400, d18O: -39.2, dD: -305.4, ch4Ppb: 640, dustPpm: 0.28, notes: 'Basal stratum near bedrock interface' },
  ];

  const strataLayers =
    dataset.boreholeProfile?.strataLayersJson && Array.isArray(dataset.boreholeProfile.strataLayersJson)
      ? (dataset.boreholeProfile.strataLayersJson as unknown as typeof defaultLayers)
      : defaultLayers;

  return (
    <div className="flex flex-col min-h-screen bg-background font-body-md text-body-md text-on-surface">
      <PortalHeader />

      <main className="w-full pt-28 bg-surface pb-20">
        {/* Top Utility Context & Polar Coordinate Breadcrumbs */}
        <div className="w-full bg-surface-container-low/70 py-space-sm px-margin-mobile md:px-margin border-b border-outline-variant/30">
          <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-space-sm text-label-sm font-label-sm">
            <nav aria-label="Breadcrumbs" className="flex items-center gap-space-xs text-on-surface-variant flex-wrap text-xs">
              <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
                <span className="material-symbols-outlined text-sm">home</span> Home
              </Link>
              <span>/</span>
              <Link href="/repository" className="hover:text-primary transition-colors">
                Repository
              </Link>
              <span>/</span>
              <span className="text-secondary">{dataset.region}</span>
              <span>/</span>
              <span className="text-on-surface font-semibold font-data-tabular">
                {dataset.archivalCode}
              </span>
            </nav>

            <div className="flex items-center gap-space-sm text-secondary text-xs">
              <span className="flex items-center gap-1 bg-surface-container px-2 py-0.5 rounded text-[11px] font-data-tabular">
                <span className="material-symbols-outlined text-xs text-tertiary">science</span>
                ARCHIVAL CODE: {dataset.archivalCode}
              </span>
              <span className="hidden sm:inline-block text-outline-variant">|</span>
              <span className="hidden sm:flex items-center gap-1 text-[11px] font-data-tabular text-tertiary font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-tertiary-container animate-pulse" />
                VAULT BAY-04 ACTIVE (-20.4°C)
              </span>
            </div>
          </div>
        </div>

        {/* Resource Hero & Primary Monograph Header */}
        <section className="w-full bg-surface-container-lowest shadow-sm py-space-lg px-margin-mobile md:px-margin border-b border-outline-variant/30">
          <div className="max-w-[1440px] mx-auto flex flex-col gap-space-md">
            {/* Institutional Badges & Provenance Tags */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-inverse-surface text-inverse-on-surface text-[11px] font-label-sm uppercase font-semibold border-l-2 border-tertiary-container shadow-xs">
                <span className="material-symbols-outlined text-xs text-tertiary-fixed-dim">policy</span>
                Designed for FAIR Principles (Demo)
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-secondary-container/60 text-on-secondary-fixed text-[11px] font-label-sm font-semibold">
                <span className="material-symbols-outlined text-xs text-primary">public</span>
                Open Access CC-BY 4.0
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-surface-container text-on-surface-variant text-[11px] font-label-sm">
                CF-1.8 Convention
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-surface-container text-on-surface-variant text-[11px] font-label-sm">
                Simulated Vault Specimen (Demo)
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-tertiary/10 text-tertiary text-[11px] font-label-sm font-semibold uppercase">
                {dataset.dataDisclaimer}
              </span>

              {/* DOI Capsule */}
              <div className="ml-auto flex flex-wrap items-center gap-1.5 bg-surface-container-low rounded px-3 py-1 text-data-tabular font-data-tabular text-[12px] text-on-surface-variant shadow-xs">
                <span className="text-secondary">DOI:</span>
                <span className="text-primary font-mono font-bold select-all">{dataset.doi}</span>
                <span className="text-[10px] text-outline font-sans">(Demo ID / not a registered DOI)</span>
              </div>
            </div>

            {/* Resource Title & Editorial Spine */}
            <div className="flex flex-col gap-space-xs mt-1">
              <h1 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface font-serif tracking-tight leading-tight">
                {dataset.title}
              </h1>
              <p className="font-body-md text-body-md text-on-surface-variant max-w-[95ch] leading-relaxed">
                {dataset.technicalAbstract}
              </p>
            </div>

            {/* Plain-Language Narrative & Rajbhasha Dual-Badge */}
            {(dataset.publicSummary || dataset.hindiSummary) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2 p-4 rounded-xl bg-surface-container/40 border border-outline-variant/30">
                {dataset.publicSummary && (
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[10px] font-bold text-primary uppercase tracking-wider flex items-center gap-1">
                      <span className="material-symbols-outlined text-xs">auto_awesome</span> Plain-Language Public Overview
                    </span>
                    <p className="text-xs text-on-surface leading-relaxed">
                      {dataset.publicSummary}
                    </p>
                  </div>
                )}
                {dataset.hindiSummary && (
                  <div className="flex flex-col gap-1.5 border-t md:border-t-0 md:border-l border-outline-variant/30 pt-3 md:pt-0 md:pl-4">
                    <span className="text-[10px] font-bold text-tertiary uppercase tracking-wider flex items-center gap-1">
                      <span className="material-symbols-outlined text-xs">translate</span> राजभाषा सारांश (Hindi Summary)
                    </span>
                    <p className="text-xs text-on-surface leading-relaxed font-hindi">
                      {dataset.hindiSummary}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Keyword Tags */}
            {dataset.tags && dataset.tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 mt-1">
                <span className="text-[11px] text-secondary font-medium mr-1">Indexed Keywords:</span>
                {dataset.tags.map((tag, i) => (
                  <span key={i} className="text-[11px] px-2 py-0.5 rounded bg-surface-container text-on-surface-variant font-mono">
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {/* Authors, Affiliations & Field Coordinates */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-md pt-space-xs border-t border-outline-variant/30">
              <div className="flex flex-wrap items-center gap-y-2 gap-x-4 text-body-sm font-body-sm text-on-surface text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-on-surface">Dr. Arvind Saxena</span>
                  <span className="text-[11px] bg-[#A6CE39]/15 text-[#325d0d] font-bold px-1.5 rounded flex items-center gap-0.5">
                    iD
                  </span>
                  <span className="text-secondary">(NCPOR Glaciology Group)</span>
                </div>
                <span className="text-outline-variant">•</span>
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-on-surface">Dr. P. Nair</span>
                  <span className="text-[11px] bg-[#A6CE39]/15 text-[#325d0d] font-bold px-1.5 rounded flex items-center gap-0.5">
                    iD
                  </span>
                  <span className="text-secondary">(National Ice Core Lab, Goa)</span>
                </div>
                <span className="text-outline-variant">•</span>
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-on-surface">Prof. Elena V. Rostova</span>
                  <span className="text-secondary">(Alfred Wegener Institute Bremerhaven)</span>
                </div>
              </div>

              {/* Action Cluster (Cite & Download) */}
              <div className="flex items-center gap-3">
                <CitationModal
                  title={dataset.title}
                  doi={dataset.doi}
                  authors="Dr. Arvind Saxena, Dr. P. Nair, Prof. Elena V. Rostova"
                  year={dataset.publishedDate ? new Date(dataset.publishedDate).getFullYear() : new Date().getFullYear()}
                />

                <AccessControlDownload
                  dataset={{
                    id: dataset.id,
                    slug: dataset.slug,
                    title: dataset.title,
                    downloadUrl: dataset.downloadUrl,
                    fileSizeMb: dataset.fileSizeMb,
                    fileFormat: dataset.fileFormat,
                    clearanceTier: dataset.clearanceTier,
                  }}
                  user={
                    session?.user
                      ? {
                          id: session.user.id || '',
                          name: session.user.name,
                          email: session.user.email || '',
                          role: session.user.role || 'PUBLIC',
                          clearanceTier: session.user.clearanceTier || 'TIER_1',
                          approvalStatus: (session.user as any).approvalStatus || 'APPROVED',
                        }
                      : null
                  }
                />
              </div>
            </div>
          </div>
        </section>

        {/* Main Body Grid */}
        <div className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin pt-10 flex flex-col gap-10">
          {/* Section A: Stratigraphy & Continuous Flow Isotopic Analyzer */}
          {dataset.boreholeProfile && (
            <StratigraphyInspector
              layers={strataLayers}
              coreCode={dataset.boreholeProfile.coreCode}
            />
          )}

          {/* Section B: Sub-Sample Aliquot Segments Table (ICSAC Clearance) */}
          {dataset.aliquots && dataset.aliquots.length > 0 && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 border-b border-outline-variant/30 pb-3">
                <div>
                  <span className="text-[10px] uppercase font-bold text-tertiary tracking-wider block">
                    Cryo-Vault Physical Inventory
                  </span>
                  <h3 className="font-headline-md text-headline-md text-on-surface font-serif">
                    Sub-Sample Aliquot Segments &amp; Physical Specimen Access
                  </h3>
                  <p className="font-body-sm text-secondary mt-1">
                    Simulated sample segments curated for -20.4°C vault storage. Destructive/non-destructive sampling demonstrates Tier 3/4 clearance and simulated ICSAC approval workflows.
                  </p>
                </div>
              </div>

              <AliquotRequestModal
                datasetId={dataset.id}
                datasetTitle={dataset.title}
                aliquots={dataset.aliquots}
              />
            </div>
          )}

          {/* Section C: Payload Metadata & Schema Preview */}
          <div className="p-6 rounded-2xl bg-surface-container-lowest border border-outline-variant/40 shadow-xs flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-outline-variant/30 pb-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[22px]">code</span>
                <h4 className="font-headline-sm text-[18px] text-on-surface font-serif">
                  {dataset.fileFormat === 'NETCDF' || dataset.fileFormat === 'NC'
                    ? 'CF-1.8 NetCDF Payload Header & Metadata Inspection'
                    : `${dataset.fileFormat} Ingested Payload Metadata & Schema`}
                </h4>
              </div>
              <span className="text-xs font-mono bg-surface-container px-2 py-0.5 rounded text-secondary">
                Format: {dataset.fileFormat} • Tier {dataset.clearanceTier.replace('TIER_', '')}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-[#081d30] text-primary-fixed font-mono text-xs overflow-x-auto max-h-72 border border-primary-fixed/20 leading-relaxed whitespace-pre">
{dataset.fileFormat === 'NETCDF' || dataset.fileFormat === 'NC'
  ? `netcdf ${dataset.slug} {
dimensions:
    depth = 2846 ;
    time = 2846 ;
variables:
    float depth(depth) ;
        depth:long_name = "borehole drilling depth below snow surface" ;
        depth:units = "m" ;
        depth:positive = "down" ;
        depth:standard_name = "depth" ;
    float age(depth) ;
        age:long_name = "calibrated calendar years before present" ;
        age:units = "cal yr BP" ;
    float delta_18O(depth) ;
        delta_18O:long_name = "stable oxygen isotope ratio delta-18O relative to VSMOW" ;
        delta_18O:units = "per mil" ;
        delta_18O:instrument = "Picarro L2130-i CRDS" ;
    float ch4_concentration(depth) ;
        ch4_concentration:long_name = "trapped gas firn methane mixing ratio" ;
        ch4_concentration:units = "ppb" ;

// global attributes:
    :title = "${dataset.title}" ;
    :institution = "National Centre for Polar and Ocean Research (NCPOR), Ministry of Earth Sciences, Govt of India" ;
    :Conventions = "CF-1.8, DataCite-4.4" ;
    :source = "43rd Indian Scientific Expedition to Antarctica (43-ISEA)" ;
    :doi = "${dataset.doi}" ;
    :treaty_article_3_alignment = "MANDATORY_OPEN_DISSEMINATION_DEMO" ;
}`
  : `payload_archive: ${dataset.slug}
archival_code: ${dataset.archivalCode}
doi: ${dataset.doi}
format: ${dataset.fileFormat}
size_mb: ${dataset.fileSizeMb}
region: ${dataset.region}
category: ${dataset.category}
fair_principles_aligned: true
scar_data_aligned: true
disclaimer: "${dataset.dataDisclaimer}"
storage_origin: "Curatorial Cold Vault Storage (Simulated)"
verification_status: "CURATED & COMMITTED (DEMO)"`}
            </div>
          </div>
        </div>
      </main>

      <PortalFooter />
    </div>
  );
}
