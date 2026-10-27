'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

interface StationMarker {
  id: string;
  name: string;
  region: string;
  coords: string;
  temp: string;
  wind: string;
  uplink: string;
  top: string;
  left: string;
}

export function PolarMap() {
  const [activeStation, setActiveStation] = useState<StationMarker | null>(null);

  const markers: StationMarker[] = [
    {
      id: 'bharati',
      name: 'Bharati Station',
      region: 'Larsemann Hills, East Antarctica',
      coords: "69°24'S, 76°11'E",
      temp: '-28.4°C',
      wind: '34 kt SE',
      uplink: 'INSAT-4CR Nominal',
      top: '68%',
      left: '62%',
    },
    {
      id: 'maitri',
      name: 'Maitri Station',
      region: 'Schirmacher Oasis, Queen Maud Land',
      coords: "70°46'S, 11°44'E",
      temp: '-19.1°C',
      wind: '18 kt E',
      uplink: 'Iridium Certus Active',
      top: '55%',
      left: '38%',
    },
    {
      id: 'himadri',
      name: 'Himadri Station',
      region: 'Ny-Ålesund, Spitsbergen, Svalbard',
      coords: "78°55'N, 11°56'E",
      temp: '-4.2°C',
      wind: '6 kt Calm',
      uplink: 'Inmarsat Fleet Online',
      top: '22%',
      left: '48%',
    },
    {
      id: 'indarc',
      name: 'IndARC Submerged Mooring',
      region: 'Kongsfjorden Fjord (192m depth)',
      coords: "78°59'N, 11°51'E",
      temp: '-1.8°C',
      wind: 'Submerged (192m)',
      uplink: 'Acoustic Telemetry Stream',
      top: '18%',
      left: '52%',
    },
  ];

  return (
    <div className="relative w-full rounded-2xl overflow-hidden bg-[#081d30] border border-primary-container/20 shadow-xl">
      {/* Map Header Toolbar */}
      <div className="absolute top-0 left-0 right-0 z-20 p-4 md:p-6 bg-gradient-to-b from-[#081d30]/90 to-transparent flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-tertiary-container animate-pulse" />
          <span className="font-label-md text-label-md text-primary-fixed uppercase tracking-wider font-semibold">
            High-Latitude Geospatial Telemetry
          </span>
          <span className="text-secondary-fixed-dim hidden sm:inline">•</span>
          <span className="font-data-tabular text-secondary-fixed-dim text-xs hidden sm:inline">
            WGS84 EPSG:3031 Antarctic Polar Stereographic
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] px-2 py-0.5 rounded bg-tertiary/20 text-tertiary-fixed font-semibold uppercase">
            Simulated demo data
          </span>
          <Link
            href="/stations"
            className="text-xs font-label-md text-primary-fixed hover:underline flex items-center gap-1"
          >
            All Stations <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
          </Link>
        </div>
      </div>

      {/* Map Visualizer Area */}
      <div className="relative w-full h-[400px] md:h-[520px]">
        <Image
          src="/images/polar-navigation-map.png"
          alt="Scientific stylized high contrast polar navigation map of Antarctica and Arctic"
          fill
          className="object-cover object-center opacity-85"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#081d30] via-transparent to-[#081d30]/40" />

        {/* Interactive Station Markers */}
        {markers.map((st) => (
          <div
            key={st.id}
            style={{ top: st.top, left: st.left }}
            className="absolute transform -translate-x-1/2 -translate-y-1/2 z-30 group cursor-pointer"
            onClick={() => setActiveStation(st)}
          >
            {/* Ripple Pulse */}
            <span className="absolute -inset-2 rounded-full bg-tertiary-container/30 animate-ping group-hover:bg-tertiary-container/50" />
            <div className="relative flex items-center justify-center w-7 h-7 rounded-full bg-[#081d30] border-2 border-tertiary-container text-tertiary-fixed shadow-lg transition-transform group-hover:scale-110">
              <span className="material-symbols-outlined text-[16px]">sensors</span>
            </div>
            {/* Hover Tooltip Label */}
            <div className="absolute left-8 top-1/2 -translate-y-1/2 bg-[#0B1F33]/95 backdrop-blur-md border border-primary-container/30 px-2.5 py-1.5 rounded-lg whitespace-nowrap shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              <span className="font-label-sm text-on-primary font-semibold block">{st.name}</span>
              <span className="font-data-tabular text-[11px] text-tertiary-fixed">{st.temp}</span>
            </div>
          </div>
        ))}

        {/* Active Station Card Overlay (Mobile or Clicked) */}
        {activeStation && (
          <div className="absolute bottom-4 left-4 right-4 md:right-auto md:w-80 bg-[#0B1F33]/95 backdrop-blur-xl border border-primary-container/40 p-4 rounded-xl shadow-2xl z-40 animate-in fade-in slide-in-from-bottom-2">
            <div className="flex items-start justify-between mb-2">
              <div>
                <span className="text-[10px] uppercase font-bold text-tertiary-fixed tracking-wider block">
                  Active Station Telemetry
                </span>
                <h4 className="font-headline-sm text-[18px] text-on-primary font-semibold">
                  {activeStation.name}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setActiveStation(null)}
                className="text-secondary-fixed hover:text-on-primary text-sm"
              >
                ✕
              </button>
            </div>
            <p className="text-secondary-fixed-dim text-xs mb-3">{activeStation.region}</p>
            <div className="grid grid-cols-2 gap-2 text-[11px] font-data-tabular mb-3">
              <div className="p-2 rounded bg-[#081d30]">
                <span className="text-outline text-[10px] uppercase block">Temp</span>
                <strong className="text-on-primary text-sm">{activeStation.temp}</strong>
              </div>
              <div className="p-2 rounded bg-[#081d30]">
                <span className="text-outline text-[10px] uppercase block">Wind</span>
                <strong className="text-on-primary text-sm">{activeStation.wind}</strong>
              </div>
            </div>
            <div className="flex items-center justify-between text-[11px] text-secondary-fixed-dim pt-2 border-t border-primary-fixed/15">
              <span>{activeStation.coords}</span>
              <span className="text-tertiary-fixed">{activeStation.uplink}</span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Station Grid */}
      <div className="relative z-20 bg-[#061625] p-4 md:p-6 border-t border-primary-fixed/15 grid grid-cols-2 lg:grid-cols-4 gap-4 text-data-tabular">
        {markers.map((st) => (
          <button
            key={st.id}
            type="button"
            onClick={() => setActiveStation(st)}
            className="flex flex-col text-left p-3 rounded-lg bg-[#0B1F33]/60 hover:bg-[#0B1F33] border border-primary-container/10 transition-colors"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="font-label-sm font-semibold text-primary-fixed text-xs">{st.name}</span>
              <span className="text-tertiary-fixed font-bold text-xs">{st.temp}</span>
            </div>
            <span className="text-[11px] text-secondary-fixed-dim truncate">{st.coords}</span>
            <span className="text-[10px] text-outline font-mono mt-0.5">{st.wind}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
