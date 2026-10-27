'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { formatFileSize } from '@/lib/format';

export interface CryoDatasetItem {
  id: string;
  title: string;
  slug: string;
  doi: string;
  archivalCode: string;
  region: 'ANTARCTICA' | 'ARCTIC' | 'SOUTHERN_OCEAN' | 'HIMALAYAS';
  category: string;
  clearanceTier: string;
  fileFormat: string;
  fileSizeMb: number;
  publishedDate?: string | Date | null;
  technicalAbstract: string;
  tags: string[];
}

interface CryoHubClientProps {
  initialDatasets: CryoDatasetItem[];
  telemetry: Array<{ name: string; temp: string; wind?: string; note?: string }>;
}

export function CryoHubClient({ initialDatasets, telemetry }: CryoHubClientProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedParam, setSelectedParam] = useState('ALL');
  const [selectedRegion, setSelectedRegion] = useState('ALL');

  const parameterPills = [
    { id: 'ALL', label: 'All Parameters' },
    { id: 'isotopes', label: 'δ¹⁸O / δD Isotopes', keyword: 'isotope' },
    { id: 'albedo', label: 'Cryo-Albedo', keyword: 'albedo' },
    { id: 'seaice', label: 'Sea Ice Extent', keyword: 'ice' },
    { id: 'microbio', label: 'Cryo-Microbiology', keyword: 'microb' },
    { id: 'aerosol', label: 'Aerosol Depth (AOD)', keyword: 'aerosol' },
  ];

  const regions = [
    { id: 'ALL', label: 'Global Cryosphere' },
    { id: 'ANTARCTICA', label: 'Antarctica (69°–71°S)' },
    { id: 'ARCTIC', label: 'Arctic (Ny-Ålesund)' },
    { id: 'HIMALAYAS', label: 'Himalaya (Chandra)' },
    { id: 'SOUTHERN_OCEAN', label: 'Southern Ocean' },
  ];

  // Filtering datasets
  const filteredDatasets = useMemo(() => {
    return initialDatasets.filter((d) => {
      // Region filter
      if (selectedRegion !== 'ALL' && d.region !== selectedRegion) return false;

      // Parameter pill filter
      if (selectedParam !== 'ALL') {
        const pill = parameterPills.find((p) => p.id === selectedParam);
        if (pill?.keyword) {
          const kw = pill.keyword.toLowerCase();
          const matchTitle = d.title.toLowerCase().includes(kw);
          const matchAbstract = d.technicalAbstract.toLowerCase().includes(kw);
          const matchTags = d.tags.some((t) => t.toLowerCase().includes(kw));
          if (!matchTitle && !matchAbstract && !matchTags) return false;
        }
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = d.title.toLowerCase().includes(q);
        const matchDoi = d.doi.toLowerCase().includes(q);
        const matchCode = d.archivalCode.toLowerCase().includes(q);
        const matchAbstract = d.technicalAbstract.toLowerCase().includes(q);
        return matchTitle || matchDoi || matchCode || matchAbstract;
      }

      return true;
    });
  }, [initialDatasets, selectedRegion, selectedParam, searchQuery]);

  return (
    <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6">
      {/* Mobile Streamlined Title Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-outline-variant/30">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-widest text-primary font-bold">
              NCPOR • MoES Cryospheric Stream
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-tertiary animate-pulse" />
            <span className="px-2 py-0.2 rounded bg-amber-100 text-amber-900 font-mono text-[10px] font-bold">
              Sample content for demonstration
            </span>
          </div>
          <h1 className="font-headline-md text-2xl sm:text-3xl font-serif font-bold text-on-surface mt-1">
            Cryosphere Data Hub
          </h1>
          <p className="text-xs text-secondary mt-0.5">
            Real-time observational telemetry and high-latitude sensor arrays from Indian polar research bases.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/repository"
            className="px-3.5 py-1.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-xs font-mono font-bold text-on-surface transition-colors flex items-center gap-1 border border-outline-variant/30"
          >
            <span>Full Archive</span>
            <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
          </Link>
        </div>
      </div>

      {/* Interactive Search & Parameter Filter Bar */}
      <div className="flex flex-col gap-3 bg-surface-container-lowest p-4 sm:p-5 rounded-2xl shadow-xs border border-outline-variant/30">
        <div className="relative w-full">
          <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-[20px]">
            filter_alt
          </span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Query dataset parameters, DOI, or cruise code..."
            className="w-full pl-10 pr-10 py-2.5 bg-surface-container-low text-on-surface rounded-xl text-xs font-medium placeholder:text-outline focus:outline-none focus:bg-surface-container focus:ring-2 focus:ring-primary/20 transition-all border border-outline-variant/30"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface text-xs"
            >
              ✕
            </button>
          )}
        </div>

        {/* Parameter Micro-Pills */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-[11px] font-mono">
            <span className="text-secondary uppercase font-bold tracking-wider">Scientific Parameters</span>
            <span className="text-primary font-bold">
              Showing {filteredDatasets.length} datasets
            </span>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
            {parameterPills.map((pill) => (
              <button
                key={pill.id}
                onClick={() => setSelectedParam(pill.id)}
                className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                  selectedParam === pill.id
                    ? 'bg-primary text-on-primary shadow-xs'
                    : 'bg-surface-container text-secondary hover:bg-surface-container-high hover:text-on-surface'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>

        {/* Regional Scope Switcher */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 pt-1 border-t border-outline-variant/20 font-mono text-xs">
          {regions.map((reg) => (
            <button
              key={reg.id}
              onClick={() => setSelectedRegion(reg.id)}
              className={`py-1.5 px-2 rounded-lg text-center font-bold text-[11px] transition-all truncate ${
                selectedRegion === reg.id
                  ? 'bg-secondary-container text-on-secondary-fixed shadow-xs'
                  : 'bg-surface-container-low text-secondary hover:bg-surface-container'
              }`}
            >
              {reg.label}
            </button>
          ))}
        </div>
      </div>

      {/* Real-Time In Situ Sensors Stack */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-tertiary animate-pulse" />
            <h2 className="font-headline-sm text-lg font-serif font-bold text-on-surface">
              Real-Time In Situ Cryo-Sensors
            </h2>
          </div>
          <span className="font-mono text-[10px] text-secondary">Synchronized In-Situ Array</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Sensor Card 1: Prydz Bay Mooring */}
          <div className="bg-surface-container-lowest p-5 rounded-2xl border border-outline-variant/30 shadow-xs flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="px-2 py-0.5 rounded bg-primary text-on-primary font-mono text-[10px] font-bold">
                    MOORING #PB-04
                  </span>
                  <span className="font-mono text-[10px] text-tertiary font-bold uppercase">
                    Telemetry Live
                  </span>
                </div>
                <h3 className="font-headline-sm text-base font-bold text-on-surface font-serif">
                  Prydz Bay Deep-Sea Mooring
                </h3>
                <span className="font-mono text-[11px] text-secondary">
                  68°30&apos;S, 77°45&apos;E • Sub-surface 200m Acoustic Array
                </span>
              </div>
              <div className="w-8 h-8 rounded-xl bg-surface-container flex items-center justify-center text-primary">
                <span className="material-symbols-outlined text-[18px]">sensors</span>
              </div>
            </div>

            {/* Gauges */}
            <div className="grid grid-cols-3 gap-2 bg-surface-container-low p-3 rounded-xl font-mono text-center">
              <div>
                <span className="text-[10px] text-secondary uppercase font-bold block">Current Velocity</span>
                <span className="font-headline-sm text-lg font-bold text-on-surface">0.42</span>
                <span className="text-[10px] text-secondary ml-1">m/s</span>
                <span className="text-[9px] text-tertiary block font-bold">↑ +0.03 drift</span>
              </div>
              <div>
                <span className="text-[10px] text-secondary uppercase font-bold block">Salinity Index</span>
                <span className="font-headline-sm text-lg font-bold text-on-surface">34.20</span>
                <span className="text-[10px] text-secondary ml-1">PSU</span>
                <span className="text-[9px] text-secondary block">Nominal circ.</span>
              </div>
              <div>
                <span className="text-[10px] text-secondary uppercase font-bold block">Thermocline</span>
                <span className="font-headline-sm text-lg font-bold text-primary">-1.68</span>
                <span className="text-[10px] text-secondary ml-1">°C</span>
                <span className="text-[9px] text-secondary block">at -200m</span>
              </div>
            </div>
          </div>

          {/* Sensor Card 2: Maitri Geomagnetic Observatory */}
          <div className="bg-surface-container-lowest p-5 rounded-2xl border border-outline-variant/30 shadow-xs flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="px-2 py-0.5 rounded bg-secondary text-on-secondary font-mono text-[10px] font-bold">
                    FLUXGATE MAGNETOMETER
                  </span>
                  <span className="font-mono text-[10px] text-tertiary font-bold uppercase">
                    Station Maitri
                  </span>
                </div>
                <h3 className="font-headline-sm text-base font-bold text-on-surface font-serif">
                  Geomagnetic Pulsation Array
                </h3>
                <span className="font-mono text-[11px] text-secondary">
                  INTERMAGNET Node MAI • Schirmacher Oasis
                </span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-fixed font-mono text-[10px] font-bold">
                Kp 2.3 Quiet
              </span>
            </div>

            {/* Sparkline Waveform */}
            <div className="flex flex-col gap-1 bg-surface-container-low p-3 rounded-xl font-mono">
              <div className="flex items-center justify-between text-[10px] text-secondary">
                <span className="uppercase font-bold">Z-Component Baseline Flux</span>
                <span className="text-primary font-bold">Δ 12.4 nT (6h window)</span>
              </div>
              <div className="w-full h-10 flex items-center justify-center">
                <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 320 40">
                  <line
                    stroke="#bec8ce"
                    strokeDasharray="2 3"
                    strokeWidth="0.75"
                    x1="0"
                    x2="320"
                    y1="20"
                    y2="20"
                  />
                  <path
                    d="M 0,22 Q 20,16 40,20 T 80,14 T 120,26 T 160,10 T 200,24 T 240,18 T 280,12 L 320,16"
                    fill="none"
                    stroke="#006783"
                    strokeLinecap="round"
                    strokeWidth="2"
                  />
                  <circle cx="160" cy="10" r="3.5" fill="#00bca8" />
                  <circle cx="320" cy="16" r="2.5" fill="#006783" />
                </svg>
              </div>
              <div className="flex justify-between text-[9px] text-secondary">
                <span>D: -21° 48.4&apos;</span>
                <span>H: 18,412 nT</span>
                <span>Z: 38,924 nT</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cryosphere Data Stream Feed */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="font-headline-sm text-lg font-serif font-bold text-on-surface">
            Cryospheric Datasets &amp; Sensor Packages
          </h2>
          <span className="font-mono text-xs text-secondary">
            {filteredDatasets.length} records available
          </span>
        </div>

        {filteredDatasets.length === 0 ? (
          <div className="p-12 text-center bg-surface-container-lowest rounded-2xl border border-outline-variant/30 text-secondary font-mono text-xs">
            No cryospheric datasets matching selected filter and query parameters.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredDatasets.map((d) => (
              <div
                key={d.id}
                className="bg-surface-container-lowest p-5 rounded-2xl border border-outline-variant/30 shadow-xs hover:border-primary/40 transition-all flex flex-col justify-between gap-3"
              >
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-surface-container text-secondary">
                      {d.region}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                        d.clearanceTier === 'TIER_1'
                          ? 'bg-emerald-100 text-emerald-900'
                          : d.clearanceTier === 'TIER_2'
                          ? 'bg-sky-100 text-sky-900'
                          : 'bg-purple-100 text-purple-900'
                      }`}
                    >
                      {d.clearanceTier}
                    </span>
                  </div>

                  <h3 className="font-headline-sm text-base font-bold text-on-surface hover:text-primary transition-colors">
                    <Link href={`/repository/${d.slug}`}>{d.title}</Link>
                  </h3>

                  <p className="text-xs text-secondary line-clamp-2 leading-relaxed">
                    {d.technicalAbstract}
                  </p>
                </div>

                <div className="pt-2 border-t border-outline-variant/20 flex items-center justify-between text-xs font-mono">
                  <span className="text-[11px] text-secondary">
                    {d.fileFormat} • {formatFileSize(d.fileSizeMb)}
                  </span>
                  <Link
                    href={`/repository/${d.slug}`}
                    className="text-primary font-bold hover:underline flex items-center gap-1 text-[11px]"
                  >
                    <span>View Record</span>
                    <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
