import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { prisma } from '@/lib/db';
import { PortalHeader } from '@/components/layout/portal-header';
import { PortalFooter } from '@/components/layout/portal-footer';
import { HeroSearch } from '@/components/home/hero-search';
import { PolarMap } from '@/components/home/polar-map';

export const dynamic = 'force-dynamic';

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

export default async function HomePage() {
  // Query real database records
  const [stations, datasets, expeditions, dispatches, totalResourceCount] = await Promise.all([
    prisma.polarStation.findMany({
      include: {
        telemetryReadings: {
          take: 1,
          orderBy: { timestamp: 'desc' },
        },
      },
    }),
    prisma.dataset.findMany({
      take: 6,
      orderBy: { citationCount: 'desc' },
      include: {
        station: { select: { name: true, region: true } },
        expedition: { select: { code: true, title: true } },
        boreholeProfile: true,
      },
    }),
    prisma.expedition.findMany({
      take: 2,
      orderBy: { departureDate: 'desc' },
    }),
    prisma.mediaDispatch.findMany({
      take: 3,
      orderBy: { publishedAt: 'desc' },
    }),
    prisma.dataset.count(),
  ]);

  // Format header telemetry items
  const headerTelemetry = stations.map((st) => {
    const reading = st.telemetryReadings[0];
    return {
      name: st.name.replace(' Station', '').toUpperCase(),
      temp: reading ? `${reading.temperatureCelsius > 0 ? '+' : ''}${reading.temperatureCelsius}°C` : '-20.0°C',
      wind: reading?.windSpeedKnots ? `${reading.windSpeedKnots} kt ${reading.windDirection}` : undefined,
    };
  });

  return (
    <div className="flex flex-col min-h-screen bg-background font-body-md text-body-md text-on-surface">
      <PortalHeader telemetry={headerTelemetry} />

      <main className="w-full pt-28 bg-background">
        {/* ========================================================= */}
        {/* SECTION 1: HERO SECTION                                   */}
        {/* ========================================================= */}
        <section className="relative w-full overflow-hidden bg-[#081d30] text-on-primary">
          {/* Hero Image Layer with Glacial Scrim */}
          <div className="absolute inset-0 z-0">
            <Image
              src="/images/hero-expedition.jpg"
              alt="Indian scientific expedition drilling ice core on Antarctic ice sheet"
              fill
              className="object-cover object-center transform scale-105 duration-1000 ease-out opacity-75"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#081d30]/95 via-[#004d63]/80 to-[#081d30]/75 mix-blend-multiply" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#081d30] via-transparent to-transparent" />
          </div>

          {/* Editorial Hero Core */}
          <div className="relative z-10 max-w-[1440px] mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin pt-14 pb-20 md:pt-20 md:pb-28 flex flex-col items-start">
            {/* Overline Institutional Label */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-[#004d63]/80 border border-primary-container/30 backdrop-blur-sm mb-6">
              <span className="material-symbols-outlined text-[16px] text-tertiary-fixed">verified</span>
              <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary-fixed font-semibold">
                Ministry of Earth Sciences • Government of India | Polar Cryosphere Archive
              </span>
            </div>

            {/* Main Headline */}
            <h1 className="font-headline-lg text-headline-lg md:font-display-xl md:text-display-xl text-on-primary max-w-4xl tracking-tight leading-tight mb-6 font-serif">
              Decoding the Cryosphere:{' '}
              <span className="italic font-normal text-primary-fixed">India&apos;s Polar</span> Climate Archive
            </h1>

            {/* Subtext */}
            <p className="font-body-lg text-body-lg text-secondary-fixed max-w-2xl leading-relaxed mb-10">
              Access peer-reviewed in-situ observations, deep ice core stratigraphy, and high-latitude sensor telemetry from India&apos;s permanently staffed Antarctic, Arctic, and Himalayan research outposts.
            </p>

            {/* Scientific Search Interface Component */}
            <HeroSearch totalCount={totalResourceCount} />
          </div>
        </section>

        {/* ========================================================= */}
        {/* SECTION 2: STATS STRIP                                    */}
        {/* ========================================================= */}
        <section className="w-full bg-surface-container-low py-8 shadow-sm border-b border-outline-variant/30">
          <div className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="flex flex-col border-l-2 border-primary pl-4">
                <div className="flex items-baseline gap-1">
                  <span className="font-headline-lg text-headline-lg text-on-surface font-bold tracking-tight">43</span>
                  <span className="font-label-md text-label-md text-primary font-bold">Years</span>
                </div>
                <span className="font-label-lg text-label-lg text-on-surface font-semibold mt-1">Annual Antarctic Missions</span>
                <span className="font-body-sm text-body-sm text-secondary">Continuous Indian presence since 1981</span>
              </div>

              <div className="flex flex-col border-l-2 border-tertiary pl-4">
                <div className="flex items-baseline gap-1">
                  <span className="font-headline-lg text-headline-lg text-on-surface font-bold tracking-tight">1,280</span>
                  <span className="font-label-md text-label-md text-tertiary font-bold">Meters</span>
                </div>
                <span className="font-label-lg text-label-lg text-on-surface font-semibold mt-1">Recovered Ice Cores</span>
                <span className="font-body-sm text-body-sm text-secondary">Cryo-preserved at -20.4°C in Goa Vault</span>
              </div>

              <div className="flex flex-col border-l-2 border-primary-container pl-4">
                <div className="flex items-baseline gap-1">
                  <span className="font-headline-lg text-headline-lg text-on-surface font-bold tracking-tight">48,200+</span>
                </div>
                <span className="font-label-lg text-label-lg text-on-surface font-semibold mt-1">NetCDF / CF-1.8 Records</span>
                <span className="font-body-sm text-body-sm text-secondary">Designed for SCAR &amp; Treaty Art. III principles (Demo)</span>
              </div>

              <div className="flex flex-col border-l-2 border-[#F5A524] pl-4">
                <div className="flex items-baseline gap-1">
                  <span className="font-headline-lg text-headline-lg text-on-surface font-bold tracking-tight">{stations.length}</span>
                  <span className="font-label-md text-label-md text-[#F5A524] font-bold">{stations.length === 1 ? 'Station' : 'Stations'}</span>
                </div>
                <span className="font-label-lg text-label-lg text-on-surface font-semibold mt-1">Permanent Polar {stations.length === 1 ? 'Base' : 'Bases'}</span>
                <span className="font-body-sm text-body-sm text-secondary">Bharati, Maitri, Himadri & IndARC</span>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* SECTION 3: INTERACTIVE POLAR MAP VISUALIZER              */}
        {/* ========================================================= */}
        <section className="w-full py-16 px-margin-mobile md:px-margin-tablet lg:px-margin bg-surface">
          <div className="max-w-[1440px] mx-auto flex flex-col gap-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2 py-0.5 rounded bg-primary/10 text-primary font-label-sm text-label-sm uppercase font-semibold">
                    Spatial Observatory
                  </span>
                  <span className="text-secondary text-xs">• {stations.length} Active Polar {stations.length === 1 ? 'Outpost' : 'Outposts'}</span>
                </div>
                <h2 className="font-headline-lg text-headline-lg text-on-surface font-serif tracking-tight">
                  High-Latitude Operations & In-Situ Sensor Nodes
                </h2>
                <p className="font-body-md text-body-md text-secondary max-w-2xl mt-1">
                  Explore satellite uplink pipes (INSAT-4CR, Iridium, Inmarsat) and sub-surface ocean moorings capturing real-time atmospheric shifts.
                </p>
              </div>

              <Link
                href="/stations"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-surface-container-high hover:bg-surface-variant font-label-md text-label-md text-on-surface transition-colors"
              >
                <span>View Full Telemetry Dashboard</span>
                <span className="material-symbols-outlined text-[16px]">open_in_new</span>
              </Link>
            </div>

            {/* Interactive Polar Map Component */}
            <PolarMap />
          </div>
        </section>

        {/* ========================================================= */}
        {/* SECTION 4: FEATURED SCIENTIFIC CORE REPOSITORY            */}
        {/* ========================================================= */}
        <section className="w-full py-16 px-margin-mobile md:px-margin-tablet lg:px-margin bg-surface-container-low border-y border-outline-variant/30">
          <div className="max-w-[1440px] mx-auto flex flex-col gap-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2 py-0.5 rounded bg-tertiary/10 text-tertiary font-label-sm text-label-sm uppercase font-semibold">
                    Cryo-Vault Showcase
                  </span>
                  <span className="text-secondary text-xs">• DataCite DOI Minted</span>
                </div>
                <h2 className="font-headline-lg text-headline-lg text-on-surface font-serif tracking-tight">
                  Featured Polar Datasets & Stratigraphy Profiles
                </h2>
                <p className="font-body-md text-body-md text-secondary max-w-2xl mt-1">
                  High-resolution continuous flow laser spectroscopy, borehole physical parameters, and sub-sample aliquots ready for institutional research clearance.
                </p>
              </div>

              <Link
                href="/repository"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary hover:bg-primary/95 text-on-primary font-label-md text-label-md font-semibold shadow-sm transition-all"
              >
                <span>Explore All Repositories</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </Link>
            </div>

            {/* Datasets Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {datasets.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl bg-surface-container-lowest p-5 border border-outline-variant/40 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
                >
                  <div className="flex flex-col gap-3">
                    {/* Top Chips */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider bg-[#0B1F33] text-on-primary border-l-2 border-tertiary-container">
                        {item.resourceType}
                      </span>
                      <span className="text-[11px] font-mono text-primary select-all">
                        DOI: {item.doi} <span className="text-[10px] text-outline font-sans font-normal">(Demo ID / not a registered DOI)</span>
                      </span>
                    </div>

                    {/* Title */}
                    <Link
                      href={`/repository/${item.slug}`}
                      className="font-headline-sm text-[19px] text-on-surface group-hover:text-primary transition-colors font-serif leading-snug line-clamp-2"
                    >
                      {item.title}
                    </Link>

                    {/* Summary */}
                    <p className="font-body-sm text-body-sm text-secondary line-clamp-3">
                      {item.publicSummary}
                    </p>

                    {/* Key Technical Horizon Chips */}
                    {item.boreholeProfile && (
                      <div className="flex flex-wrap gap-1.5 pt-1 text-[11px] font-data-tabular">
                        <span className="px-2 py-0.5 rounded bg-surface-container text-on-surface-variant">
                          Depth: <strong>{item.boreholeProfile.totalDepthMeters}m</strong>
                        </span>
                        <span className="px-2 py-0.5 rounded bg-surface-container text-on-surface-variant">
                          Age: <strong>{item.boreholeProfile.temporalSpanCalYrBp} cal yr BP</strong>
                        </span>
                        <span className="px-2 py-0.5 rounded bg-surface-container text-primary font-semibold">
                          Vault: -20.4°C
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Card Bottom Ribbon */}
                  <div className="pt-4 mt-4 border-t border-outline-variant/30 flex items-center justify-between text-label-sm text-secondary">
                    <div className="flex items-center gap-3 text-xs">
                      <span className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-[15px]">format_quote</span>
                        {item.citationCount} {item.citationCount === 1 ? 'Citation' : 'Citations'}
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-[15px]">download</span>
                        {item.downloadCount} {item.downloadCount === 1 ? 'Download' : 'Downloads'}
                      </span>
                    </div>
                    <Link
                      href={`/repository/${item.slug}`}
                      className="font-semibold text-primary hover:underline flex items-center gap-1"
                    >
                      <span>{getResourceActionLabel(item)}</span>
                      <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* SECTION 5: EXPEDITIONS & SHIP OPERATIONS                  */}
        {/* ========================================================= */}
        <section className="w-full py-16 px-margin-mobile md:px-margin-tablet lg:px-margin bg-surface">
          <div className="max-w-[1440px] mx-auto flex flex-col gap-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <span className="px-2 py-0.5 rounded bg-[#F5A524]/15 text-[#9a5c00] font-label-sm text-label-sm uppercase font-semibold">
                  Field Logistics & Marine Traverses
                </span>
                <h2 className="font-headline-lg text-headline-lg text-on-surface font-serif tracking-tight mt-1">
                  Indian Scientific Expeditions to Antarctica (ISEA)
                </h2>
                <p className="font-body-md text-body-md text-secondary max-w-2xl mt-1">
                  Annual research voyages aboard polar icebreaker vessels, staging logistics from Cape Town to Larsemann Hills and Schirmacher Oasis.
                </p>
              </div>
              <Link
                href="/expeditions"
                className="font-label-md text-primary hover:underline flex items-center gap-1"
              >
                Expedition Archives <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </Link>
            </div>

            {/* Expedition Cards Showcase */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Feature 1: R/V Vasily Golovnin */}
              <div className="relative rounded-2xl overflow-hidden bg-[#081d30] text-on-primary min-h-[360px] flex flex-col justify-end p-6 md:p-8 shadow-lg group">
                <Image
                  src="/images/vasily-golovnin.jpg"
                  alt="R/V Vasily Golovnin cutting through Antarctic pack ice"
                  fill
                  className="object-cover object-center group-hover:scale-105 transition-transform duration-700 opacity-60"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#081d30] via-[#081d30]/60 to-transparent" />
                <div className="relative z-10 flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-primary text-on-primary text-[10px] uppercase font-bold tracking-wider">
                      Flagship Icebreaker
                    </span>
                    <span className="text-secondary-fixed text-xs font-mono">43-ISEA Deployment</span>
                  </div>
                  <h3 className="font-headline-md text-headline-md text-on-primary font-serif">
                    R/V Vasily Golovnin Pack Ice Traverses
                  </h3>
                  <p className="text-secondary-fixed text-sm max-w-lg">
                    Navigating 1.8-meter multi-year sea ice in Prydz Bay to deliver heavy drilling payloads and cryogenic core barrels to Bharati Station.
                  </p>
                  <div className="pt-3 flex items-center gap-4 text-xs font-data-tabular text-primary-fixed">
                    <span>Cores Recovered: <strong>14 Units</strong></span>
                    <span>•</span>
                    <span>Data Payload: <strong>1.84 TB</strong></span>
                  </div>
                </div>
              </div>

              {/* Feature 2: Expedition List Details */}
              <div className="flex flex-col gap-4">
                {expeditions.map((exp) => (
                  <div
                    key={exp.id}
                    className="p-6 rounded-xl bg-surface-container-lowest border border-outline-variant/40 shadow-xs flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-label-sm text-primary font-bold uppercase tracking-wider text-xs">
                          {exp.code} • Season {exp.season}
                        </span>
                        <span className="text-[11px] px-2 py-0.5 rounded bg-tertiary/10 text-tertiary font-semibold">
                          {exp.isCompleted ? 'Mission Completed' : 'Active Field Ops'}
                        </span>
                      </div>
                      <h4 className="font-headline-sm text-headline-sm text-on-surface font-serif">
                        {exp.title}
                      </h4>
                      <p className="font-body-sm text-body-sm text-secondary mt-1 line-clamp-2">
                        {exp.summary}
                      </p>
                    </div>

                    <div className="pt-4 mt-4 border-t border-outline-variant/30 flex items-center justify-between text-xs text-secondary font-data-tabular">
                      <span>Lead: <strong>{exp.leadScientist}</strong></span>
                      <span className="text-primary font-semibold">{exp.vesselName}</span>
                    </div>
                  </div>
                ))}

                {/* Simulated Data Badge */}
                <div className="p-3 rounded-lg bg-surface-container text-xs text-secondary text-center">
                  All expedition routes, waypoints, and payload metrics reflect sample content for demonstration.
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* SECTION 6: DISPATCHES FROM THE CRYOSPHERE (MEDIA HUB)     */}
        {/* ========================================================= */}
        <section className="w-full py-16 px-margin-mobile md:px-margin-tablet lg:px-margin bg-surface-container-low border-t border-outline-variant/30">
          <div className="max-w-[1440px] mx-auto flex flex-col gap-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <span className="px-2 py-0.5 rounded bg-tertiary/10 text-tertiary font-label-sm text-label-sm uppercase font-semibold">
                  Editorial Journalism & Field Logs
                </span>
                <h2 className="font-headline-lg text-headline-lg text-on-surface font-serif tracking-tight mt-1">
                  Dispatches from the Cryosphere
                </h2>
                <p className="font-body-md text-body-md text-secondary max-w-2xl mt-1">
                  First-hand scientific chronicles, photo essays, and research reflections written by Indian glaciologists at the edge of the world.
                </p>
              </div>

              <Link
                href="/media"
                className="font-label-md text-primary hover:underline flex items-center gap-1"
              >
                All Dispatches <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </Link>
            </div>

            {/* Articles Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {dispatches.map((article) => (
                <Link
                  key={article.id}
                  href={`/media/${article.slug}`}
                  className="rounded-xl overflow-hidden bg-surface-container-lowest border border-outline-variant/40 shadow-xs hover:shadow-md transition-all flex flex-col group"
                >
                  <div className="relative w-full h-48 bg-[#081d30]">
                    <Image
                      src={article.coverImageUrl || '/images/glaciologist-fieldwork.jpg'}
                      alt={article.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3 px-2 py-0.5 rounded bg-[#081d30]/80 backdrop-blur-sm text-primary-fixed text-[10px] font-bold uppercase tracking-wider">
                      {article.category}
                    </div>
                  </div>

                  <div className="p-5 flex flex-col flex-1 justify-between gap-3">
                    <div>
                      <h3 className="font-headline-sm text-[18px] text-on-surface group-hover:text-primary transition-colors font-serif leading-snug line-clamp-2">
                        {article.title}
                      </h3>
                      <p className="font-body-sm text-body-sm text-secondary mt-2 line-clamp-3">
                        {article.excerpt}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-outline-variant/30 flex items-center justify-between text-xs text-secondary font-data-tabular">
                      <span>{article.authorName}</span>
                      <span>{article.readingTimeMin} min read</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* SECTION 7: ASK ANTHERXH AI CALLOUT                        */}
        {/* ========================================================= */}
        <section className="w-full py-16 px-margin-mobile md:px-margin-tablet lg:px-margin bg-gradient-to-b from-[#081d30] to-[#0B1F33] text-on-primary">
          <div className="max-w-[1440px] mx-auto rounded-2xl border border-primary-container/30 bg-[#061625]/80 backdrop-blur-xl p-8 md:p-12 shadow-2xl flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="flex flex-col max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-tertiary-container/20 border border-tertiary-container/30 text-tertiary-fixed text-xs font-semibold w-fit mb-4">
                <span className="material-symbols-outlined text-[16px]">auto_awesome</span>
                <span>Ask AntherXH AI Scientific Research Assistant</span>
              </div>
              <h2 className="font-headline-lg text-headline-lg md:font-display-xl md:text-display-xl text-on-primary font-serif tracking-tight leading-tight mb-4">
                Query 40,000+ Polar Datasets with Grounded Citations
              </h2>
              <p className="font-body-lg text-secondary-fixed leading-relaxed mb-6">
                Switch effortlessly between <strong>Technical Rigor</strong> (with LaTeX formulas, confidence ratings, and simulated DataCite DOIs) and <strong>Public Comprehension</strong> (plain English &amp; Rajbhasha Hindi).
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/ask-antherxh"
                  className="px-6 py-3 rounded-xl bg-tertiary hover:bg-tertiary/90 text-on-tertiary font-label-lg font-bold flex items-center gap-2 shadow-lg transition-all"
                >
                  <span className="material-symbols-outlined text-[20px]">chat</span>
                  <span>Launch Research Workspace</span>
                </Link>
                <Link
                  href="/repository"
                  className="px-6 py-3 rounded-xl bg-surface-container-high/20 hover:bg-surface-container-high/30 text-primary-fixed border border-primary-fixed/30 font-label-lg font-semibold transition-colors"
                >
                  Browse Document Corpus
                </Link>
              </div>
            </div>

            {/* Simulated Chat Bubble Preview */}
            <div className="w-full lg:w-96 rounded-xl bg-[#081d30] border border-primary-fixed/20 p-5 shadow-inner text-xs font-mono space-y-3">
              <div className="flex items-center justify-between text-secondary-fixed-dim border-b border-primary-fixed/15 pb-2">
                <span>INQUIRY CHUNK #74.2M</span>
                <span className="text-tertiary-fixed">CONFIDENCE: 98.4%</span>
              </div>
              <p className="text-secondary-fixed">
                &quot;What does the delta-18O excursion at 74.2m in Larsemann C04 indicate?&quot;
              </p>
              <div className="p-3 rounded bg-[#0B1F33] text-primary-fixed leading-relaxed border-l-2 border-tertiary-container">
                At 74.2m depth (~2,150 cal yr BP), δ18O drops to -34.8‰ with methane reaching 710 ppb, recording late Holocene atmospheric cooling.
                <div className="mt-2 text-[10px] text-tertiary-fixed font-bold">
                  [Ref: DOI 10.5065/ncpor.c04.2023]
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PortalFooter />
    </div>
  );
}
