import React from 'react';
import Link from 'next/link';
import { searchResources } from '@/lib/search';
import { PortalHeader } from '@/components/layout/portal-header';
import { PortalFooter } from '@/components/layout/portal-footer';
import { formatFileSize } from '@/lib/format';

interface RepositoryPageProps {
  searchParams: {
    q?: string;
    type?: string;
    region?: string;
    category?: string;
    tier?: string;
    format?: string;
    sort?: string;
    page?: string;
  };
}

function getResourceActionLabel(resource: {
  resourceType: string;
  category?: string;
  boreholeProfile?: any;
}): string {
  if (resource.resourceType === 'REPORT') return 'View Report';
  if (resource.resourceType === 'PUBLICATION') return 'View Publication';
  if (resource.resourceType === 'PHOTO') return 'View Photo';
  if (resource.resourceType === 'VIDEO') return 'View Video';
  if (resource.resourceType === 'ACTIVITY') return 'View Activity';
  if (resource.category === 'ICE_CORES' || Boolean(resource.boreholeProfile)) {
    return 'View Stratigraphy & Data';
  }
  return 'View Dataset & Metadata';
}

export default async function RepositoryPage({ searchParams }: RepositoryPageProps) {
  const query = searchParams.q || '';
  const resourceType = searchParams.type || 'ALL';
  const region = searchParams.region || 'ALL';
  const category = searchParams.category || 'ALL';
  const clearanceTier = searchParams.tier || 'ALL';
  const fileFormat = searchParams.format || 'ALL';
  const sort = searchParams.sort || 'relevance';
  const page = parseInt(searchParams.page || '1', 10);

  const searchResult = await searchResources({
    query,
    resourceType,
    region,
    category,
    clearanceTier,
    fileFormat,
    sort,
    page,
    pageSize: 10,
  });

  const { items, totalCount, totalPages, hasSemanticBoost } = searchResult;

  // Multi-facet filter definitions
  const typeOptions = [
    { id: 'ALL', label: 'All Payloads' },
    { id: 'DATASET', label: 'Datasets (NetCDF/CSV)' },
    { id: 'REPORT', label: 'Scientific Reports' },
    { id: 'PUBLICATION', label: 'Peer-Reviewed Papers' },
    { id: 'PHOTO', label: 'Expedition Photography' },
    { id: 'VIDEO', label: 'Fieldwork Video' },
    { id: 'ACTIVITY', label: 'Field Activities' },
  ];

  const regionOptions = [
    { id: 'ALL', label: 'All Polar Sectors' },
    { id: 'ANTARCTICA', label: 'Antarctica (Larsemann/Maitri)' },
    { id: 'ARCTIC', label: 'Arctic (Ny-Ålesund/IndARC)' },
    { id: 'SOUTHERN_OCEAN', label: 'Southern Ocean (Prydz Bay)' },
    { id: 'HIMALAYAS', label: 'Himalayas (Cryosphere)' },
  ];

  const tierOptions = [
    { id: 'ALL', label: 'All Clearance Tiers' },
    { id: 'TIER_1', label: 'Tier 1: Open Public (SCAR-Aligned)' },
    { id: 'TIER_2', label: 'Tier 2: Academic & Research' },
    { id: 'TIER_3', label: 'Tier 3: PI Sensor Streams' },
    { id: 'TIER_4', label: 'Tier 4: Physical Aliquot Vault' },
  ];

  const categoryOptions = [
    { id: 'ALL', label: 'All Scientific Categories' },
    { id: 'ICE_CORES', label: 'Ice Core Stratigraphy' },
    { id: 'OCEANOGRAPHY', label: 'Oceanographic Moorings' },
    { id: 'METEOROLOGY', label: 'Meteorology & AWS' },
    { id: 'GLACIOLOGY', label: 'Glaciology & Firn' },
    { id: 'MICROBIAL_GENOMICS', label: 'Microbial Genomics' },
  ];

  // Helper to build URL with query params
  const buildUrl = (overrides: Record<string, string | number>) => {
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    if (resourceType !== 'ALL') params.set('type', resourceType);
    if (region !== 'ALL') params.set('region', region);
    if (category !== 'ALL') params.set('category', category);
    if (clearanceTier !== 'ALL') params.set('tier', clearanceTier);
    if (fileFormat !== 'ALL') params.set('format', fileFormat);
    if (sort !== 'relevance') params.set('sort', sort);
    if (page > 1) params.set('page', String(page));

    Object.entries(overrides).forEach(([k, v]) => {
      if (v === 'ALL' || v === '' || v === 'relevance' || (k === 'page' && v === 1)) {
        params.delete(k);
      } else {
        params.set(k, String(v));
      }
    });

    const str = params.toString();
    return `/repository${str ? `?${str}` : ''}`;
  };

  const hasActiveFilters =
    Boolean(query) ||
    resourceType !== 'ALL' ||
    region !== 'ALL' ||
    category !== 'ALL' ||
    clearanceTier !== 'ALL' ||
    fileFormat !== 'ALL';

  return (
    <div className="flex flex-col min-h-screen bg-background font-body-md text-body-md text-on-surface">
      <PortalHeader />

      <main className="w-full pt-28 bg-background pb-16">
        {/* Top Context & Repository Banner */}
        <div className="w-full bg-surface-container-lowest border-b border-outline-variant/30 py-8 px-margin-mobile md:px-margin-tablet lg:px-margin shadow-xs">
          <div className="max-w-[1440px] mx-auto flex flex-col gap-4">
            {/* Breadcrumb Bar */}
            <div className="flex items-center gap-2 text-label-sm text-outline uppercase tracking-wider">
              <Link href="/" className="hover:text-primary transition-colors">
                Home
              </Link>
              <span>/</span>
              <span className="text-primary font-bold">Repository</span>
            </div>

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 rounded bg-inverse-surface text-inverse-on-surface text-[11px] font-label-sm uppercase font-semibold border-l-2 border-tertiary-container">
                    SCAR Data Principles • Antarctic Treaty Art. III (Demo)
                  </span>
                  {hasSemanticBoost && (
                    <span className="px-2 py-0.5 rounded bg-tertiary-container/30 text-tertiary text-[11px] font-semibold flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">auto_awesome</span>
                      pgvector Semantic Boost Active
                    </span>
                  )}
                </div>
                <h1 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface font-serif tracking-tight">
                  Open Polar Scientific Knowledge Repository
                </h1>
                <p className="font-body-md text-secondary max-w-3xl mt-1">
                  Query validated NetCDF-4 payloads, continuous-flow cavity ring-down isotopic records, and cryo-vault specimen strata curated by NCPOR.
                </p>
              </div>

              {/* Fast Stats Badge */}
              <div className="flex items-center gap-3 bg-surface-container-low px-4 py-2.5 rounded-xl border border-outline-variant/30 font-data-tabular">
                <div className="flex flex-col text-right">
                  <span className="text-xs text-outline uppercase font-semibold">Indexed Records</span>
                  <span className="font-headline-sm text-primary font-bold text-lg">
                    {totalCount} {totalCount === 1 ? 'item' : 'items'}
                  </span>
                </div>
                <span className="w-2.5 h-2.5 rounded-full bg-tertiary-container animate-pulse" />
              </div>
            </div>

            {/* Interactive Search Bar & Sort Row */}
            <div className="mt-2 flex flex-col md:flex-row items-stretch gap-3">
              <form action="/repository" method="GET" className="flex-1 flex items-center bg-surface-container-low rounded-xl px-3.5 py-2 border border-outline-variant/40 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all">
                <span className="material-symbols-outlined text-outline text-[22px] mr-2">search</span>
                <input
                  type="text"
                  name="q"
                  defaultValue={query}
                  placeholder="Search by keywords, borehole ID, DOI, chemical formula (δ18O, CH4), or expedition..."
                  className="w-full bg-transparent border-0 font-body-md text-on-surface placeholder:text-outline focus:outline-none"
                />
                {resourceType !== 'ALL' && <input type="hidden" name="type" value={resourceType} />}
                {region !== 'ALL' && <input type="hidden" name="region" value={region} />}
                {category !== 'ALL' && <input type="hidden" name="category" value={category} />}
                {clearanceTier !== 'ALL' && <input type="hidden" name="tier" value={clearanceTier} />}
                <button
                  type="submit"
                  className="ml-2 px-4 py-1.5 rounded-lg bg-primary text-on-primary font-label-sm font-semibold hover:bg-primary/95 transition-colors"
                >
                  Search
                </button>
              </form>

              {/* Sort Selector */}
              <div className="flex items-center gap-2 self-end md:self-auto bg-surface-container-low px-3 py-2 rounded-xl border border-outline-variant/40 text-xs font-label-sm">
                <span className="text-outline uppercase font-semibold">Sort:</span>
                <Link
                  href={buildUrl({ sort: 'relevance' })}
                  className={`px-2 py-1 rounded transition-colors ${sort === 'relevance' ? 'bg-primary text-on-primary font-bold' : 'hover:text-primary'}`}
                >
                  Relevance
                </Link>
                <Link
                  href={buildUrl({ sort: 'citations_desc' })}
                  className={`px-2 py-1 rounded transition-colors ${sort === 'citations_desc' ? 'bg-primary text-on-primary font-bold' : 'hover:text-primary'}`}
                >
                  Citations
                </Link>
                <Link
                  href={buildUrl({ sort: 'date_desc' })}
                  className={`px-2 py-1 rounded transition-colors ${sort === 'date_desc' ? 'bg-primary text-on-primary font-bold' : 'hover:text-primary'}`}
                >
                  Newest
                </Link>
              </div>
            </div>

            {/* Active Filter Chips */}
            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                <span className="font-semibold text-secondary">Active Filters:</span>
                {query && (
                  <Link
                    href={buildUrl({ q: '' })}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container text-on-surface hover:bg-error-container hover:text-error transition-colors"
                  >
                    Query: &quot;{query}&quot; ✕
                  </Link>
                )}
                {resourceType !== 'ALL' && (
                  <Link
                    href={buildUrl({ type: 'ALL' })}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container text-on-surface hover:bg-error-container hover:text-error transition-colors"
                  >
                    Type: {resourceType} ✕
                  </Link>
                )}
                {region !== 'ALL' && (
                  <Link
                    href={buildUrl({ region: 'ALL' })}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container text-on-surface hover:bg-error-container hover:text-error transition-colors"
                  >
                    Region: {region} ✕
                  </Link>
                )}
                {category !== 'ALL' && (
                  <Link
                    href={buildUrl({ category: 'ALL' })}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container text-on-surface hover:bg-error-container hover:text-error transition-colors"
                  >
                    Category: {category} ✕
                  </Link>
                )}
                {clearanceTier !== 'ALL' && (
                  <Link
                    href={buildUrl({ tier: 'ALL' })}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container text-on-surface hover:bg-error-container hover:text-error transition-colors"
                  >
                    Tier: {clearanceTier} ✕
                  </Link>
                )}
                <Link
                  href="/repository"
                  className="text-error hover:underline font-semibold ml-2"
                >
                  Clear All Filters
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Main Body Layout: Facet Filters Sidebar + Results List */}
        <div className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin pt-8 flex flex-col lg:flex-row gap-8">
          {/* ========================================================= */}
          {/* LEFT SIDEBAR: MULTI-FACET FILTER RAIL                     */}
          {/* ========================================================= */}
          <aside className="w-full lg:w-72 shrink-0 flex flex-col gap-6 select-none">
            {/* Filter Category 1: Payload Type */}
            <div className="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant/40 shadow-xs flex flex-col gap-2">
              <span className="font-label-sm uppercase tracking-wider text-outline font-bold text-[11px]">
                Payload Type
              </span>
              <div className="flex flex-col gap-1 text-xs">
                {typeOptions.map((opt) => (
                  <Link
                    key={opt.id}
                    href={buildUrl({ type: opt.id, page: 1 })}
                    className={`px-2.5 py-1.5 rounded-lg transition-colors flex items-center justify-between ${
                      resourceType === opt.id
                        ? 'bg-primary text-on-primary font-semibold'
                        : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {resourceType === opt.id && <span className="text-[10px]">✓</span>}
                  </Link>
                ))}
              </div>
            </div>

            {/* Filter Category 2: Polar Region */}
            <div className="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant/40 shadow-xs flex flex-col gap-2">
              <span className="font-label-sm uppercase tracking-wider text-outline font-bold text-[11px]">
                Polar Geographic Sector
              </span>
              <div className="flex flex-col gap-1 text-xs">
                {regionOptions.map((opt) => (
                  <Link
                    key={opt.id}
                    href={buildUrl({ region: opt.id, page: 1 })}
                    className={`px-2.5 py-1.5 rounded-lg transition-colors flex items-center justify-between ${
                      region === opt.id
                        ? 'bg-primary text-on-primary font-semibold'
                        : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {region === opt.id && <span className="text-[10px]">✓</span>}
                  </Link>
                ))}
              </div>
            </div>

            {/* Filter Category 3: Clearance Tier */}
            <div className="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant/40 shadow-xs flex flex-col gap-2">
              <span className="font-label-sm uppercase tracking-wider text-outline font-bold text-[11px]">
                Access Clearance Tier
              </span>
              <div className="flex flex-col gap-1 text-xs">
                {tierOptions.map((opt) => (
                  <Link
                    key={opt.id}
                    href={buildUrl({ tier: opt.id, page: 1 })}
                    className={`px-2.5 py-1.5 rounded-lg transition-colors flex items-center justify-between ${
                      clearanceTier === opt.id
                        ? 'bg-primary text-on-primary font-semibold'
                        : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {clearanceTier === opt.id && <span className="text-[10px]">✓</span>}
                  </Link>
                ))}
              </div>
            </div>

            {/* Filter Category 4: Scientific Discipline */}
            <div className="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant/40 shadow-xs flex flex-col gap-2">
              <span className="font-label-sm uppercase tracking-wider text-outline font-bold text-[11px]">
                Research Discipline
              </span>
              <div className="flex flex-col gap-1 text-xs">
                {categoryOptions.map((opt) => (
                  <Link
                    key={opt.id}
                    href={buildUrl({ category: opt.id, page: 1 })}
                    className={`px-2.5 py-1.5 rounded-lg transition-colors flex items-center justify-between ${
                      category === opt.id
                        ? 'bg-primary text-on-primary font-semibold'
                        : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {category === opt.id && <span className="text-[10px]">✓</span>}
                  </Link>
                ))}
              </div>
            </div>

            {/* AI Assistant Quick Callout */}
            <div className="p-5 rounded-xl bg-[#081d30] text-primary-fixed border border-primary-container/30 shadow-md flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-tertiary-fixed text-[20px]">
                  auto_awesome
                </span>
                <span className="font-label-sm uppercase tracking-wider text-on-primary font-bold text-xs">
                  Ask AntherXH AI
                </span>
              </div>
              <p className="text-secondary-fixed text-xs leading-relaxed">
                Looking for specific isotopic excursions or borehole horizons? Ask our scientific assistant directly.
              </p>
              <Link
                href="/ask-antherxh"
                className="px-3.5 py-2 rounded-lg bg-tertiary hover:bg-tertiary/90 text-on-tertiary font-label-sm font-bold text-center text-xs transition-colors"
              >
                Open AI Research Assistant
              </Link>
            </div>
          </aside>

          {/* ========================================================= */}
          {/* RIGHT COLUMN: DATASET RESULTS LIST                        */}
          {/* ========================================================= */}
          <div className="flex-1 flex flex-col gap-6">
            {/* Results Counter Bar */}
            <div className="flex items-center justify-between text-xs text-secondary font-data-tabular">
              <span>
                Showing <strong>{items.length}</strong> of <strong>{totalCount}</strong> published {totalCount === 1 ? 'item' : 'items'}
              </span>
              <span className="text-outline">
                Page {page} of {totalPages}
              </span>
            </div>

            {/* EMPTY STATE */}
            {items.length === 0 ? (
              <div className="p-12 rounded-2xl bg-surface-container-lowest border border-outline-variant/40 shadow-xs flex flex-col items-center justify-center text-center gap-4 my-8">
                <div className="w-16 h-16 rounded-2xl bg-surface-container flex items-center justify-center text-outline">
                  <span className="material-symbols-outlined text-[36px]">search_off</span>
                </div>
                <div className="max-w-md">
                  <h3 className="font-headline-sm text-headline-sm text-on-surface font-serif">
                    No cryospheric records found
                  </h3>
                  <p className="font-body-sm text-secondary mt-1">
                    No datasets matched your current combination of keywords and facet filters. Try broadening your scope or clearing specific filters.
                  </p>
                </div>
                <Link
                  href="/repository"
                  className="px-5 py-2.5 rounded-lg bg-primary text-on-primary font-label-md font-semibold hover:bg-primary/95 transition-all shadow-xs"
                >
                  Reset All Filters
                </Link>
              </div>
            ) : (
              /* RESULTS CARDS */
              <div className="flex flex-col gap-4">
                {items.map((item) => (
                  <article
                    key={item.id}
                    className="p-6 rounded-xl bg-surface-container-lowest border border-outline-variant/40 shadow-xs hover:shadow-md transition-all flex flex-col gap-4 group"
                  >
                    {/* Header Ribbon */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Type Badge */}
                        <span className="px-2.5 py-0.5 rounded text-[11px] font-label-sm uppercase font-bold tracking-wider bg-[#0B1F33] text-on-primary border-l-2 border-tertiary-container shadow-xs">
                          {item.resourceType}
                        </span>

                        {/* Clearance Tier Badge */}
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-label-sm font-semibold ${
                            item.clearanceTier === 'TIER_1'
                              ? 'bg-secondary-container text-on-secondary-fixed'
                              : item.clearanceTier === 'TIER_2'
                              ? 'bg-primary-fixed text-on-primary-fixed'
                              : item.clearanceTier === 'TIER_3'
                              ? 'bg-[#F5A524]/20 text-[#9a5c00]'
                              : 'bg-error-container text-error'
                          }`}
                        >
                          {item.clearanceTier.replace('_', ' ')}
                        </span>

                        {/* Format Tag */}
                        <span className="px-2 py-0.5 rounded bg-surface-container text-on-surface-variant text-[11px] font-data-tabular">
                          {item.fileFormat}
                        </span>

                        {/* Sample Data Disclaimer Label */}
                        <span className="px-1.5 py-0.2 rounded bg-tertiary/10 text-tertiary text-[10px] uppercase font-bold">
                          {item.dataDisclaimer}
                        </span>
                      </div>

                      {/* DOI Capsule */}
                      <div className="flex flex-wrap items-center gap-1.5 text-[12px] font-mono font-data-tabular bg-surface-container-low px-2.5 py-1 rounded select-all text-secondary">
                        <span className="text-outline">DOI:</span>
                        <span className="text-primary font-bold">{item.doi}</span>
                        <span className="text-[10px] text-outline font-sans font-normal">(Demo ID / not a registered DOI)</span>
                      </div>
                    </div>

                    {/* Title & Archival Code */}
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2 text-xs font-data-tabular text-outline uppercase tracking-wider">
                        <span>Code: {item.archivalCode}</span>
                        {item.station && (
                          <>
                            <span>•</span>
                            <span className="text-on-surface-variant font-semibold">
                              {item.station.name}
                            </span>
                          </>
                        )}
                        {item.expedition && (
                          <>
                            <span>•</span>
                            <span className="text-primary font-semibold">
                              {item.expedition.code}
                            </span>
                          </>
                        )}
                      </div>

                      <Link
                        href={`/repository/${item.slug}`}
                        className="font-headline-sm text-[21px] text-on-surface group-hover:text-primary transition-colors font-serif leading-snug"
                      >
                        {item.title}
                      </Link>
                    </div>

                    {/* Abstract Snippet */}
                    <p className="font-body-md text-secondary line-clamp-3">
                      {item.publicSummary}
                    </p>

                    {/* Borehole & Stratigraphy Technical Horizon Ribbon (if ice core) */}
                    {item.boreholeProfile && (
                      <div className="flex flex-wrap items-center gap-3 p-3 rounded-lg bg-surface-container-low border border-outline-variant/30 text-xs font-data-tabular">
                        <div>
                          <span className="text-outline uppercase block text-[10px]">Total Depth</span>
                          <strong className="text-on-surface">{item.boreholeProfile.totalDepthMeters}m</strong>
                        </div>
                        <div className="h-6 w-px bg-outline-variant/40" />
                        <div>
                          <span className="text-outline uppercase block text-[10px]">Temporal Span</span>
                          <strong className="text-on-surface">{item.boreholeProfile.temporalSpanCalYrBp} cal yr BP</strong>
                        </div>
                        <div className="h-6 w-px bg-outline-variant/40" />
                        <div>
                          <span className="text-outline uppercase block text-[10px]">Storage Vault</span>
                          <strong className="text-primary font-semibold">Goa Bay-04 (-20.4°C)</strong>
                        </div>
                        <div className="h-6 w-px bg-outline-variant/40" />
                        <div>
                          <span className="text-outline uppercase block text-[10px]">Aliquot Segments</span>
                          <strong className="text-tertiary">
                            {item.aliquots?.length ?? 0}{' '}
                            {(item.aliquots?.length ?? 0) === 1 ? 'Segment' : 'Segments'} Cataloged
                          </strong>
                        </div>
                      </div>
                    )}

                    {/* Bottom Action Ribbon */}
                    <div className="pt-3 border-t border-outline-variant/30 flex flex-wrap items-center justify-between gap-3 text-xs text-secondary font-data-tabular">
                      <div className="flex items-center gap-4">
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-[16px]">format_quote</span>
                          {item.citationCount} {item.citationCount === 1 ? 'Citation' : 'Citations'}
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-[16px]">download</span>
                          {item.downloadCount} {item.downloadCount === 1 ? 'Download' : 'Downloads'}
                        </span>
                        <span>Size: {formatFileSize(item.fileSizeMb)}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Link
                          href={`/repository/${item.slug}`}
                          className="px-4 py-2 rounded-lg bg-primary hover:bg-primary/95 text-on-primary font-label-sm font-semibold transition-colors flex items-center gap-1.5 shadow-xs"
                        >
                          <span>{getResourceActionLabel(item)}</span>
                          <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {/* PAGINATION */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-6 border-t border-outline-variant/30 font-label-md">
                <Link
                  href={buildUrl({ page: Math.max(1, page - 1) })}
                  className={`px-4 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high transition-colors flex items-center gap-1 ${
                    page <= 1 ? 'pointer-events-none opacity-40' : ''
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">chevron_left</span>
                  <span>Previous</span>
                </Link>

                <span className="text-xs text-secondary font-data-tabular">
                  Page <strong>{page}</strong> of <strong>{totalPages}</strong>
                </span>

                <Link
                  href={buildUrl({ page: Math.min(totalPages, page + 1) })}
                  className={`px-4 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high transition-colors flex items-center gap-1 ${
                    page >= totalPages ? 'pointer-events-none opacity-40' : ''
                  }`}
                >
                  <span>Next</span>
                  <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </main>

      <PortalFooter />
    </div>
  );
}
