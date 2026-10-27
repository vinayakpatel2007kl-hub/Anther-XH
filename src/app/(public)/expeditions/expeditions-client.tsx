'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';

// Dynamic import with ssr: false for Leaflet map component
const ExpeditionMap = dynamic(
  () => import('@/components/expeditions/expedition-map'),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[520px] bg-[#071524] rounded-2xl flex flex-col items-center justify-center text-[#72d2fa] font-mono gap-3">
        <span className="w-8 h-8 rounded-full border-2 border-[#72d2fa] border-t-transparent animate-spin" />
        <span className="text-xs uppercase tracking-widest font-bold">
          Initializing Polar Cartographic Engine...
        </span>
      </div>
    ),
  }
);

interface Waypoint {
  lat: number;
  lon: number;
  name: string;
}

export interface ExpeditionItem {
  id: string;
  code: string;
  title: string;
  season: string;
  region: 'ANTARCTICA' | 'ARCTIC' | 'SOUTHERN_OCEAN' | 'HIMALAYAS';
  leadScientist: string;
  leadOrcid?: string | null;
  vesselName: string;
  departurePort: string;
  arrivalPort: string;
  departureDate: string | Date;
  returnDate?: string | Date | null;
  isCompleted: boolean;
  recoveredCoresCount: number;
  dataPayloadGb: number;
  waypointsJson: Waypoint[];
  summary: string;
  dataDisclaimer: string;
  datasets?: Array<{ id: string; title: string; slug: string }>;
  dispatches?: Array<{ id: string; title: string; slug: string }>;
}

interface ExpeditionsClientProps {
  expeditions: ExpeditionItem[];
}

export function ExpeditionsClient({ expeditions }: ExpeditionsClientProps) {
  const [selectedRegion, setSelectedRegion] = useState<string>('ALL');
  const [selectedYear, setSelectedYear] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<'MAP' | 'TIMELINE'>('MAP');
  const [selectedExpedition, setSelectedExpedition] = useState<ExpeditionItem | null>(
    expeditions[0] || null
  );

  // Region filtering
  const filteredExpeditions = expeditions.filter((exp) => {
    const matchesRegion =
      selectedRegion === 'ALL' || exp.region.toLowerCase() === selectedRegion.toLowerCase();

    const expYear = new Date(exp.departureDate).getFullYear().toString();
    const matchesYear =
      selectedYear === 'ALL' || exp.season.includes(selectedYear) || expYear === selectedYear;

    return matchesRegion && matchesYear;
  });

  // Calculate Region Counts directly from DB data
  const regionCounts = {
    ALL: expeditions.length,
    ANTARCTICA: expeditions.filter((e) => e.region === 'ANTARCTICA').length,
    ARCTIC: expeditions.filter((e) => e.region === 'ARCTIC').length,
    SOUTHERN_OCEAN: expeditions.filter((e) => e.region === 'SOUTHERN_OCEAN').length,
    HIMALAYAS: expeditions.filter((e) => e.region === 'HIMALAYAS').length,
  };

  return (
    <div className="flex flex-col w-full">
      {/* ========================================================= */}
      {/* HEADER & METADATA SECTION                                 */}
      {/* ========================================================= */}
      <section className="w-full bg-surface-container-lowest px-margin-mobile md:px-margin-tablet lg:px-margin pt-6 pb-8 border-b border-outline-variant/30 shadow-xs">
        <div className="max-w-[1440px] mx-auto flex flex-col gap-6">
          {/* Breadcrumb Bar */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-mono text-xs text-secondary">
            <Link href="/" className="hover:text-primary transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-on-surface font-semibold">Expeditions</span>
            <span>/</span>
            <span className="text-primary font-bold">Polar & Cryospheric Operations</span>
          </nav>

          {/* Headline and Metrics */}
          <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6">
            <div className="max-w-3xl flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-inverse-surface text-tertiary-fixed font-mono text-[11px] font-bold uppercase tracking-wider">
                  <span className="w-2 h-2 rounded-full bg-tertiary-container animate-pulse" />
                  NCPOR Expeditionary Registry
                </span>
                <span className="font-mono text-xs text-secondary">REF: EXP-ARCHIVE-V4.9</span>
              </div>
              <h1 className="font-headline-lg text-2xl md:text-4xl text-on-surface font-serif font-bold tracking-tight">
                Scientific Expeditions Directory & Spatial Operations
              </h1>
              <p className="font-body-md text-sm md:text-base text-on-surface-variant leading-relaxed">
                Coordinated polar, oceanic, and glaciological missions conducted by the National Centre for Polar and Ocean Research across the East Antarctic craton, Ny-Ålesund Arctic atmospheric corridor, Chandra-Bhaga Himalayan catchments, and Southern Ocean circumpolar convergence.
              </p>
            </div>

            {/* Metric Registry Chips (from DB counts) */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <div className="flex flex-col px-3.5 py-2 rounded-xl bg-surface-container-low border border-outline-variant/30">
                <span className="font-mono text-[10px] text-secondary uppercase font-bold">Antarctica</span>
                <span className="font-headline-sm text-lg font-serif font-bold text-on-surface">
                  {regionCounts.ANTARCTICA} <span className="text-xs font-sans text-secondary font-normal">ISEA</span>
                </span>
              </div>
              <div className="flex flex-col px-3.5 py-2 rounded-xl bg-surface-container-low border border-outline-variant/30">
                <span className="font-mono text-[10px] text-secondary uppercase font-bold">Arctic</span>
                <span className="font-headline-sm text-lg font-serif font-bold text-on-surface">
                  {regionCounts.ARCTIC} <span className="text-xs font-sans text-secondary font-normal">Runs</span>
                </span>
              </div>
              <div className="flex flex-col px-3.5 py-2 rounded-xl bg-surface-container-low border border-outline-variant/30">
                <span className="font-mono text-[10px] text-secondary uppercase font-bold">Southern Ocean</span>
                <span className="font-headline-sm text-lg font-serif font-bold text-on-surface">
                  {regionCounts.SOUTHERN_OCEAN} <span className="text-xs font-sans text-secondary font-normal">Cruises</span>
                </span>
              </div>
              <div className="flex flex-col px-3.5 py-2 rounded-xl bg-surface-container-low border border-outline-variant/30">
                <span className="font-mono text-[10px] text-secondary uppercase font-bold">Himalayas</span>
                <span className="font-headline-sm text-lg font-serif font-bold text-on-surface">
                  {regionCounts.HIMALAYAS} <span className="text-xs font-sans text-secondary font-normal">Seasons</span>
                </span>
              </div>
              <div className="flex flex-col px-3.5 py-2 rounded-xl bg-inverse-surface text-inverse-on-surface shadow-xs">
                <span className="font-mono text-[10px] text-tertiary-fixed font-bold uppercase tracking-wider flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-tertiary-container animate-pulse" />
                  Live Campaign
                </span>
                <span className="font-mono text-xs font-bold text-white">43-ISEA • Nom. Status</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* CONTROL & FILTER STRIP                                    */}
      {/* ========================================================= */}
      <section className="w-full bg-surface-container px-margin-mobile md:px-margin-tablet lg:px-margin py-3 border-b border-outline-variant/30">
        <div className="max-w-[1440px] mx-auto flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          {/* Geographic Realm Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => setSelectedRegion('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                selectedRegion === 'ALL'
                  ? 'bg-inverse-surface text-inverse-on-surface shadow-xs'
                  : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-high'
              }`}
            >
              <span>All Sectors</span>
              <span className="px-1.5 py-0.2 rounded bg-white/20 text-[10px] font-mono">
                {regionCounts.ALL}
              </span>
            </button>
            <button
              onClick={() => setSelectedRegion('ANTARCTICA')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                selectedRegion === 'ANTARCTICA'
                  ? 'bg-[#006783] text-white shadow-xs'
                  : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-high'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-[#72d2fa]" />
              <span>Antarctica</span>
              <span className="text-[10px] font-mono text-secondary">{regionCounts.ANTARCTICA}</span>
            </button>
            <button
              onClick={() => setSelectedRegion('ARCTIC')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                selectedRegion === 'ARCTIC'
                  ? 'bg-[#006b5f] text-white shadow-xs'
                  : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-high'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-[#3cddc7]" />
              <span>Arctic Svalbard</span>
              <span className="text-[10px] font-mono text-secondary">{regionCounts.ARCTIC}</span>
            </button>
            <button
              onClick={() => setSelectedRegion('SOUTHERN_OCEAN')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                selectedRegion === 'SOUTHERN_OCEAN'
                  ? 'bg-[#1e40af] text-white shadow-xs'
                  : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-high'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-[#60a5fa]" />
              <span>Southern Ocean</span>
              <span className="text-[10px] font-mono text-secondary">{regionCounts.SOUTHERN_OCEAN}</span>
            </button>
            <button
              onClick={() => setSelectedRegion('HIMALAYAS')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                selectedRegion === 'HIMALAYAS'
                  ? 'bg-[#7c3aed] text-white shadow-xs'
                  : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-high'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-[#c084fc]" />
              <span>Himalayas (Himansh)</span>
              <span className="text-[10px] font-mono text-secondary">{regionCounts.HIMALAYAS}</span>
            </button>
          </div>

          {/* Right Controls: Year Filter & View Switcher */}
          <div className="flex items-center gap-3">
            {/* Year / Season Selector */}
            <div className="flex items-center gap-1 bg-surface-container-lowest px-2 py-1 rounded-lg border border-outline-variant/30 text-xs font-mono">
              <span className="text-secondary uppercase text-[10px] font-bold mr-1">Season:</span>
              {['ALL', '2024', '2023', '2022'].map((yr) => (
                <button
                  key={yr}
                  onClick={() => setSelectedYear(yr)}
                  className={`px-2 py-0.5 rounded text-xs transition-colors ${
                    selectedYear === yr
                      ? 'bg-primary text-on-primary font-bold'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>

            {/* View Mode Toggle: Map vs. Timeline */}
            <div className="flex items-center bg-surface-container-lowest p-0.5 rounded-lg border border-outline-variant/30 text-xs font-mono">
              <button
                onClick={() => setViewMode('MAP')}
                className={`px-3 py-1 rounded-md flex items-center gap-1 transition-colors ${
                  viewMode === 'MAP'
                    ? 'bg-secondary-container text-on-secondary-fixed font-bold'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-[15px]">map</span>
                <span>Map</span>
              </button>
              <button
                onClick={() => setViewMode('TIMELINE')}
                className={`px-3 py-1 rounded-md flex items-center gap-1 transition-colors ${
                  viewMode === 'TIMELINE'
                    ? 'bg-secondary-container text-on-secondary-fixed font-bold'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-[15px]">timeline</span>
                <span>Timeline</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* MAIN VIEWPORT: INTERACTIVE MAP OR TIMELINE + SIDE PANEL   */}
      {/* ========================================================= */}
      <section className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Visual: Map or Timeline View (8 cols) */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            {viewMode === 'MAP' ? (
              <div className="h-[540px] w-full rounded-2xl overflow-hidden shadow-xl border border-outline-variant/30">
                <ExpeditionMap
                  expeditions={filteredExpeditions}
                  selectedExpedition={selectedExpedition}
                  onSelectExpedition={(exp) => {
                    const match = expeditions.find((e) => e.id === exp.id);
                    if (match) setSelectedExpedition(match);
                  }}
                />
              </div>
            ) : (
              /* Timeline View */
              <div className="bg-surface-container-lowest p-6 md:p-8 rounded-2xl border border-outline-variant/30 shadow-xs flex flex-col gap-6">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs uppercase tracking-widest text-primary font-bold">
                    Chronological Field Campaigns Timeline
                  </span>
                  <span className="font-mono text-xs text-secondary">
                    {filteredExpeditions.length} Recorded Expeditions
                  </span>
                </div>

                <div className="relative border-l-2 border-primary/30 pl-6 ml-2 space-y-8">
                  {filteredExpeditions.map((exp) => (
                    <div
                      key={exp.id}
                      onClick={() => setSelectedExpedition(exp)}
                      className={`relative cursor-pointer group p-4 rounded-xl border transition-all ${
                        selectedExpedition?.id === exp.id
                          ? 'bg-secondary-container/30 border-primary shadow-xs'
                          : 'bg-surface-container-low border-outline-variant/20 hover:bg-surface-container'
                      }`}
                    >
                      {/* Timeline Dot */}
                      <span className="absolute -left-[31px] top-6 w-3 h-3 rounded-full bg-primary ring-4 ring-surface" />

                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                        <span className="font-bold text-primary">{exp.code} • Season {exp.season}</span>
                        <span className="px-2 py-0.5 rounded bg-surface-container-high text-secondary">
                          {exp.region}
                        </span>
                      </div>

                      <h3 className="font-headline-sm text-base md:text-lg font-serif font-bold text-on-surface mt-1 group-hover:text-primary transition-colors">
                        {exp.title}
                      </h3>

                      <p className="text-xs text-on-surface-variant line-clamp-2 mt-1 leading-relaxed">
                        {exp.summary}
                      </p>

                      <div className="flex items-center justify-between text-[11px] font-mono text-secondary pt-3 mt-2 border-t border-outline-variant/20">
                        <span>Lead: {exp.leadScientist}</span>
                        <span>Vessel: {exp.vesselName}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Expedition Selector Strip */}
            <div className="bg-surface-container-lowest p-4 rounded-2xl border border-outline-variant/30 flex flex-col gap-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-secondary font-bold">
                Select Expedition ({filteredExpeditions.length} available):
              </span>
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {filteredExpeditions.map((exp) => (
                  <button
                    key={exp.id}
                    onClick={() => setSelectedExpedition(exp)}
                    className={`px-3 py-1.5 rounded-lg font-mono text-xs font-bold whitespace-nowrap transition-colors border ${
                      selectedExpedition?.id === exp.id
                        ? 'bg-primary text-on-primary border-primary shadow-xs'
                        : 'bg-surface-container text-on-surface-variant border-outline-variant/20 hover:bg-surface-container-high'
                    }`}
                  >
                    {exp.code}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Side Panel: Expedition Details Dossier (4 cols) */}
          <aside className="lg:col-span-4 flex flex-col gap-6">
            {selectedExpedition ? (
              <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/30 shadow-xs flex flex-col gap-5 sticky top-28">
                {/* Header Badge */}
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="px-2.5 py-0.5 rounded-full bg-primary text-on-primary font-bold">
                    {selectedExpedition.code}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-surface-container-high text-secondary font-bold">
                    {selectedExpedition.region}
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <h2 className="font-headline-sm text-xl font-serif font-bold text-on-surface leading-snug">
                    {selectedExpedition.title}
                  </h2>
                  <span className="font-mono text-xs text-secondary">
                    Season: {selectedExpedition.season}
                  </span>
                </div>

                <div className="h-px bg-outline-variant/20" />

                {/* Operations Key Metrics */}
                <div className="grid grid-cols-2 gap-3 font-mono text-xs">
                  <div className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/20 flex flex-col gap-0.5">
                    <span className="text-[10px] text-secondary uppercase font-bold">Vessel / Fleet</span>
                    <strong className="text-on-surface font-sans text-xs truncate">
                      {selectedExpedition.vesselName}
                    </strong>
                  </div>
                  <div className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/20 flex flex-col gap-0.5">
                    <span className="text-[10px] text-secondary uppercase font-bold">Recovered Cores</span>
                    <strong className="text-primary text-sm font-bold">
                      {selectedExpedition.recoveredCoresCount} Cores
                    </strong>
                  </div>
                  <div className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/20 flex flex-col gap-0.5">
                    <span className="text-[10px] text-secondary uppercase font-bold">Data Payload</span>
                    <strong className="text-on-surface font-bold">
                      {selectedExpedition.dataPayloadGb} GB
                    </strong>
                  </div>
                  <div className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/20 flex flex-col gap-0.5">
                    <span className="text-[10px] text-secondary uppercase font-bold">Operational Status</span>
                    <strong className="text-tertiary font-bold">
                      {selectedExpedition.isCompleted ? 'Completed' : 'Active Fieldwork'}
                    </strong>
                  </div>
                </div>

                {/* Logistics & Personnel */}
                <div className="flex flex-col gap-2 text-xs font-mono">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-secondary">Lead Scientist:</span>
                    <strong className="text-on-surface text-right">{selectedExpedition.leadScientist}</strong>
                  </div>
                  {selectedExpedition.leadOrcid && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-secondary">ORCID ID:</span>
                      <span className="text-primary">{selectedExpedition.leadOrcid}</span>
                    </div>
                  )}
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-secondary">Departure:</span>
                    <span className="text-on-surface text-right font-sans text-[11px]">
                      {selectedExpedition.departurePort} (
                      {new Date(selectedExpedition.departureDate).toLocaleDateString()})
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-secondary">Arrival / Station:</span>
                    <span className="text-on-surface text-right font-sans text-[11px]">
                      {selectedExpedition.arrivalPort}
                    </span>
                  </div>
                </div>

                {/* Summary Narrative */}
                <div className="flex flex-col gap-1.5 pt-2 border-t border-outline-variant/20">
                  <span className="font-mono text-[10px] text-secondary uppercase font-bold">
                    Mission Synthesis:
                  </span>
                  <p className="font-body-sm text-xs text-on-surface-variant leading-relaxed">
                    {selectedExpedition.summary}
                  </p>
                </div>

                {/* Waypoints Sequence List */}
                {selectedExpedition.waypointsJson && selectedExpedition.waypointsJson.length > 0 && (
                  <div className="flex flex-col gap-1.5 pt-2 border-t border-outline-variant/20">
                    <span className="font-mono text-[10px] text-secondary uppercase font-bold">
                      Logged Coordinate Waypoints:
                    </span>
                    <div className="flex flex-col gap-1 font-mono text-[11px] text-on-surface-variant max-h-36 overflow-y-auto pr-1">
                      {selectedExpedition.waypointsJson.map((wp, wIdx) => (
                        <div
                          key={wIdx}
                          className="flex items-center justify-between p-1.5 rounded bg-surface-container text-[10px]"
                        >
                          <span className="truncate max-w-[180px] font-semibold text-on-surface">
                            {wIdx + 1}. {wp.name}
                          </span>
                          <span className="text-secondary shrink-0">
                            {wp.lat.toFixed(2)}°, {wp.lon.toFixed(2)}°
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Sample Disclaimer Note */}
                <div className="pt-2 border-t border-outline-variant/20 text-[10px] font-mono text-outline">
                  {selectedExpedition.dataDisclaimer}
                </div>
              </div>
            ) : (
              <div className="p-8 text-center bg-surface-container-low rounded-2xl border border-dashed border-outline-variant text-secondary text-xs">
                Select an expedition to view operational dossier.
              </div>
            )}
          </aside>
        </div>
      </section>
    </div>
  );
}
