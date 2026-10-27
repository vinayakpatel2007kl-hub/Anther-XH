'use client';

import React, { useState } from 'react';
import Link from 'next/link';

export interface TelemetryReadingItem {
  id: string;
  timestamp: string;
  temperatureCelsius: number;
  windSpeedKnots: number;
  windDirection: string;
  relativeHumidity?: number | null;
  pressureHpa?: number | null;
  solarRadiationWm2?: number | null;
  uplinkPipe: string;
  uplinkHealth: string;
  disclaimerNote: string;
  rawTelemetryJson: {
    seaIceExtentKm2?: number | null;
    sensorNode?: string;
    batteryVoltageV?: number;
    sensorHealth?: string;
  };
}

export interface StationItem {
  id: string;
  name: string;
  slug: string;
  region: 'ANTARCTICA' | 'ARCTIC' | 'SOUTHERN_OCEAN' | 'HIMALAYAS';
  latitude: number;
  longitude: number;
  elevationMeters: number;
  establishedYear: number;
  description: string;
  isOperational: boolean;
  dataDisclaimer: string;
  datasets?: Array<{ id: string; title: string; slug: string; category: string }>;
  readings: TelemetryReadingItem[];
}

interface StationsClientProps {
  stations: StationItem[];
}

export function StationsClient({ stations }: StationsClientProps) {
  const [selectedStationSlug, setSelectedStationSlug] = useState<string>(
    stations[0]?.slug || 'bharati-station'
  );
  const [activeChartTab, setActiveChartTab] = useState<'TEMPERATURE' | 'SEA_ICE'>('TEMPERATURE');
  const [hoveredPointIndex, setHoveredPointIndex] = useState<number | null>(null);

  const selectedStation =
    stations.find((s) => s.slug === selectedStationSlug) || stations[0];

  const readings = selectedStation?.readings || [];
  const latestReading = readings[readings.length - 1] || null;

  // Temperature Chart Bounds
  const temps = readings.map((r) => r.temperatureCelsius);
  const minTemp = temps.length > 0 ? Math.floor(Math.min(...temps) - 2) : -30;
  const maxTemp = temps.length > 0 ? Math.ceil(Math.max(...temps) + 2) : 0;
  const tempRange = Math.max(1, maxTemp - minTemp);

  // Sea Ice Chart Bounds
  const seaIceValues = readings
    .map((r) => r.rawTelemetryJson?.seaIceExtentKm2)
    .filter((v): v is number => typeof v === 'number');
  const hasSeaIceData = seaIceValues.length > 0;
  const minSeaIce = hasSeaIceData ? Math.floor(Math.min(...seaIceValues) - 1) : 0;
  const maxSeaIce = hasSeaIceData ? Math.ceil(Math.max(...seaIceValues) + 1) : 25;
  const seaIceRange = Math.max(1, maxSeaIce - minSeaIce);

  // SVG Chart Dimensions
  const chartWidth = 720;
  const chartHeight = 220;
  const paddingLeft = 55;
  const paddingRight = 30;
  const paddingTop = 25;
  const paddingBottom = 40;
  const plotWidth = chartWidth - paddingLeft - paddingRight;
  const plotHeight = chartHeight - paddingTop - paddingBottom;

  // Compute SVG Points for Temperature
  const tempSvgPoints = readings.map((r, idx) => {
    const x = paddingLeft + (idx / Math.max(1, readings.length - 1)) * plotWidth;
    const y =
      paddingTop +
      plotHeight -
      ((r.temperatureCelsius - minTemp) / tempRange) * plotHeight;
    return { x, y, val: r.temperatureCelsius, time: new Date(r.timestamp) };
  });

  const tempPathD =
    tempSvgPoints.length > 0
      ? tempSvgPoints.reduce((acc, p, idx) => {
          return idx === 0 ? `M ${p.x},${p.y}` : `${acc} L ${p.x},${p.y}`;
        }, '')
      : '';

  const tempAreaD =
    tempSvgPoints.length > 0
      ? `${tempPathD} L ${tempSvgPoints[tempSvgPoints.length - 1].x},${
          paddingTop + plotHeight
        } L ${tempSvgPoints[0].x},${paddingTop + plotHeight} Z`
      : '';

  // Compute SVG Points for Sea Ice
  const seaIceSvgPoints = readings.map((r, idx) => {
    const val = r.rawTelemetryJson?.seaIceExtentKm2 || 0;
    const x = paddingLeft + (idx / Math.max(1, readings.length - 1)) * plotWidth;
    const y =
      paddingTop +
      plotHeight -
      ((val - minSeaIce) / seaIceRange) * plotHeight;
    return { x, y, val, time: new Date(r.timestamp) };
  });

  const seaIcePathD =
    seaIceSvgPoints.length > 0
      ? seaIceSvgPoints.reduce((acc, p, idx) => {
          return idx === 0 ? `M ${p.x},${p.y}` : `${acc} L ${p.x},${p.y}`;
        }, '')
      : '';

  const seaIceAreaD =
    seaIceSvgPoints.length > 0
      ? `${seaIcePathD} L ${seaIceSvgPoints[seaIceSvgPoints.length - 1].x},${
          paddingTop + plotHeight
        } L ${seaIceSvgPoints[0].x},${paddingTop + plotHeight} Z`
      : '';

  return (
    <div className="flex flex-col w-full">
      {/* ========================================================= */}
      {/* HEADER & METADATA SECTION                                 */}
      {/* ========================================================= */}
      <section className="w-full bg-surface-container-lowest px-margin-mobile md:px-margin-tablet lg:px-margin pt-6 pb-8 border-b border-outline-variant/30 shadow-xs">
        <div className="max-w-[1440px] mx-auto flex flex-col gap-6">
          {/* Breadcrumb Navigation */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-mono text-xs text-secondary">
            <Link href="/" className="hover:text-primary transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-on-surface font-semibold">Stations</span>
            <span>/</span>
            <span className="text-primary font-bold">In-Situ Polar Telemetry</span>
          </nav>

          <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6">
            <div className="max-w-3xl flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-inverse-surface text-tertiary-fixed font-mono text-[11px] font-bold uppercase tracking-wider">
                  <span className="w-2 h-2 rounded-full bg-tertiary-container animate-pulse" />
                  NCPOR Polar Telemetry Network
                </span>
                <span className="px-2 py-0.5 rounded bg-amber-100 border border-amber-300 text-amber-900 font-mono text-[10px] font-bold uppercase tracking-wider">
                  Simulated demo data
                </span>
              </div>
              <h1 className="font-headline-lg text-2xl md:text-4xl text-on-surface font-serif font-bold tracking-tight">
                Polar Research Stations & In-Situ Sensor Telemetry
              </h1>
              <p className="font-body-md text-sm md:text-base text-on-surface-variant leading-relaxed">
                Direct automated feeds streaming from Indian polar stations across Antarctica, the Arctic, and the Himalayas. Measures surface air temperatures, wind vectors, pressure, solar irradiance, and cryosphere proxies.
              </p>
            </div>

            {/* Network Summary Badge */}
            <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/30 flex items-center gap-4 shrink-0 font-mono text-xs">
              <div className="flex flex-col">
                <span className="text-[10px] text-secondary uppercase font-bold">Network Status</span>
                <strong className="text-tertiary font-bold flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-tertiary animate-pulse" />
                  5 Stations Online
                </strong>
                <span className="text-[10px] text-outline">Simulated demo data</span>
              </div>
              <div className="w-px h-9 bg-outline-variant/30" />
              <div className="flex flex-col">
                <span className="text-[10px] text-secondary uppercase font-bold">Satellite Uplink</span>
                <strong className="text-on-surface">INSAT-4CR & Iridium</strong>
                <span className="text-[10px] text-secondary">Nominal Relay</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* STATION SELECTOR TABS STRIP                               */}
      {/* ========================================================= */}
      <section className="w-full bg-surface-container px-margin-mobile md:px-margin-tablet lg:px-margin py-3 border-b border-outline-variant/30 sticky top-20 z-20 backdrop-blur-md">
        <div className="max-w-[1440px] mx-auto flex items-center gap-2 overflow-x-auto pb-1">
          {stations.map((st) => (
            <button
              key={st.slug}
              onClick={() => setSelectedStationSlug(st.slug)}
              className={`px-4 py-2 rounded-xl font-mono text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 border ${
                selectedStationSlug === st.slug
                  ? 'bg-primary text-on-primary border-primary shadow-sm'
                  : 'bg-surface-container-lowest text-on-surface-variant border-outline-variant/30 hover:bg-surface-container-high'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  st.region === 'ANTARCTICA'
                    ? 'bg-[#72d2fa]'
                    : st.region === 'ARCTIC'
                    ? 'bg-[#3cddc7]'
                    : 'bg-[#c084fc]'
                }`}
              />
              <span>{st.name}</span>
              <span className="text-[10px] opacity-75 font-normal">
                ({st.readings[st.readings.length - 1]?.temperatureCelsius ?? '--'}°C)
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* ========================================================= */}
      {/* ACTIVE STATION METRICS & INTERACTIVE CHARTS               */}
      {/* ========================================================= */}
      <section className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Workspace (8 cols) */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            {/* Active Station Header Card */}
            <div className="bg-surface-container-lowest p-6 md:p-8 rounded-2xl border border-outline-variant/30 shadow-xs flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-mono text-[11px] font-bold uppercase">
                    {selectedStation.region}
                  </span>
                  <span className="font-mono text-xs text-secondary">
                    Est. {selectedStation.establishedYear}
                  </span>
                  <span className="px-2 py-0.2 rounded bg-amber-100 text-amber-900 border border-amber-300 font-mono text-[10px] font-bold uppercase">
                    Simulated demo data
                  </span>
                </div>
                <Link
                  href={`/stations/${selectedStation.slug}`}
                  className="inline-flex items-center gap-1 text-primary hover:underline font-mono text-xs font-semibold"
                >
                  <span>Detailed Station Dossier</span>
                  <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                </Link>
              </div>

              <div>
                <h2 className="font-headline-lg text-2xl md:text-3xl font-serif font-bold text-on-surface">
                  {selectedStation.name}
                </h2>
                <p className="font-body-md text-xs md:text-sm text-on-surface-variant leading-relaxed mt-1">
                  {selectedStation.description}
                </p>
              </div>

              {/* Coordinates Pill Deck */}
              <div className="flex flex-wrap items-center gap-3 pt-2 text-xs font-mono text-secondary">
                <span>Lat: {selectedStation.latitude.toFixed(4)}°</span>
                <span>•</span>
                <span>Lon: {selectedStation.longitude.toFixed(4)}°</span>
                <span>•</span>
                <span>
                  Elevation: {selectedStation.elevationMeters > 0 ? `+${selectedStation.elevationMeters}m` : `${selectedStation.elevationMeters}m depth`}
                </span>
              </div>
            </div>

            {/* Live Telemetry Gauges (Grid of 6 Cards) */}
            {latestReading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {/* Gauge 1: Temperature */}
                <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/30 shadow-xs flex flex-col gap-1">
                  <div className="flex items-center justify-between text-[10px] font-mono text-secondary uppercase font-bold">
                    <span>Air Temp</span>
                    <span className="material-symbols-outlined text-primary text-[16px]">thermostat</span>
                  </div>
                  <div className="flex items-baseline gap-1 font-mono">
                    <span className="font-headline-sm text-2xl font-bold text-on-surface">
                      {latestReading.temperatureCelsius.toFixed(1)}
                    </span>
                    <span className="text-xs text-secondary">°C</span>
                  </div>
                  <span className="text-[10px] font-mono text-tertiary">
                    {latestReading.disclaimerNote}
                  </span>
                </div>

                {/* Gauge 2: Wind Vector */}
                <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/30 shadow-xs flex flex-col gap-1">
                  <div className="flex items-center justify-between text-[10px] font-mono text-secondary uppercase font-bold">
                    <span>Wind Vector</span>
                    <span className="material-symbols-outlined text-primary text-[16px]">air</span>
                  </div>
                  <div className="flex items-baseline gap-1 font-mono">
                    <span className="font-headline-sm text-2xl font-bold text-on-surface">
                      {latestReading.windSpeedKnots.toFixed(0)}
                    </span>
                    <span className="text-xs text-secondary">kt {latestReading.windDirection}</span>
                  </div>
                  <span className="text-[10px] font-mono text-secondary">Katabatic / Coastal</span>
                </div>

                {/* Gauge 3: Relative Humidity */}
                <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/30 shadow-xs flex flex-col gap-1">
                  <div className="flex items-center justify-between text-[10px] font-mono text-secondary uppercase font-bold">
                    <span>Humidity</span>
                    <span className="material-symbols-outlined text-primary text-[16px]">humidity_percentage</span>
                  </div>
                  <div className="flex items-baseline gap-1 font-mono">
                    <span className="font-headline-sm text-2xl font-bold text-on-surface">
                      {latestReading.relativeHumidity ? `${latestReading.relativeHumidity.toFixed(0)}%` : '--'}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-secondary">Sensor Node 01</span>
                </div>

                {/* Gauge 4: Barometric Pressure */}
                <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/30 shadow-xs flex flex-col gap-1">
                  <div className="flex items-center justify-between text-[10px] font-mono text-secondary uppercase font-bold">
                    <span>Pressure</span>
                    <span className="material-symbols-outlined text-primary text-[16px]">speed</span>
                  </div>
                  <div className="flex items-baseline gap-1 font-mono">
                    <span className="font-headline-sm text-xl font-bold text-on-surface">
                      {latestReading.pressureHpa ? `${latestReading.pressureHpa.toFixed(1)}` : '--'}
                    </span>
                    <span className="text-xs text-secondary">hPa</span>
                  </div>
                  <span className="text-[10px] font-mono text-secondary">Calibrated baseline</span>
                </div>

                {/* Gauge 5: Solar Radiation */}
                <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/30 shadow-xs flex flex-col gap-1">
                  <div className="flex items-center justify-between text-[10px] font-mono text-secondary uppercase font-bold">
                    <span>Solar Radiation</span>
                    <span className="material-symbols-outlined text-primary text-[16px]">sunny</span>
                  </div>
                  <div className="flex items-baseline gap-1 font-mono">
                    <span className="font-headline-sm text-xl font-bold text-on-surface">
                      {latestReading.solarRadiationWm2 ? `${latestReading.solarRadiationWm2.toFixed(0)}` : '0'}
                    </span>
                    <span className="text-xs text-secondary">W/m²</span>
                  </div>
                  <span className="text-[10px] font-mono text-secondary">Pyranometer flux</span>
                </div>

                {/* Gauge 6: Satellite Relay */}
                <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/30 shadow-xs flex flex-col gap-1">
                  <div className="flex items-center justify-between text-[10px] font-mono text-secondary uppercase font-bold">
                    <span>Telemetry Uplink</span>
                    <span className="material-symbols-outlined text-tertiary text-[16px]">satellite</span>
                  </div>
                  <div className="flex items-baseline gap-1 font-mono">
                    <span className="font-headline-sm text-sm font-bold text-primary truncate">
                      {latestReading.uplinkPipe}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-tertiary font-bold">
                    {latestReading.uplinkHealth} (Active)
                  </span>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center bg-surface-container-low rounded-2xl border border-dashed border-outline-variant text-secondary text-xs">
                No telemetry readings recorded for this station yet.
              </div>
            )}

            {/* ========================================================= */}
            {/* INTERACTIVE CHART DECK WITH AXIS LABELS & SOURCE NOTE     */}
            {/* ========================================================= */}
            <div className="bg-surface-container-lowest p-6 md:p-8 rounded-2xl border border-outline-variant/30 shadow-xs flex flex-col gap-6">
              {/* Chart Header & Tab Switcher */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-outline-variant/30">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-surface-container-high font-mono text-[10px] font-bold uppercase text-primary">
                      Environmental Timeseries
                    </span>
                    <span className="font-mono text-xs text-secondary">24-Hour Synoptic Window</span>
                  </div>
                  <h3 className="font-headline-sm text-xl font-serif font-bold text-on-surface mt-1">
                    {activeChartTab === 'TEMPERATURE'
                      ? 'Air Temperature (°C) Timeseries Profile'
                      : 'Cryospheric Sea-Ice Extent (Million km²)'}
                  </h3>
                </div>

                <div className="flex items-center bg-surface-container p-0.5 rounded-lg text-xs font-mono">
                  <button
                    onClick={() => setActiveChartTab('TEMPERATURE')}
                    className={`px-3 py-1.5 rounded-md font-bold transition-colors ${
                      activeChartTab === 'TEMPERATURE'
                        ? 'bg-primary text-on-primary shadow-xs'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    Temperature
                  </button>
                  {hasSeaIceData && (
                    <button
                      onClick={() => setActiveChartTab('SEA_ICE')}
                      className={`px-3 py-1.5 rounded-md font-bold transition-colors ${
                        activeChartTab === 'SEA_ICE'
                          ? 'bg-primary text-on-primary shadow-xs'
                          : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      Sea Ice Extent
                    </button>
                  )}
                </div>
              </div>

              {/* SVG Timeseries Chart Area */}
              <div className="relative w-full overflow-x-auto">
                <svg
                  className="w-full h-64 overflow-visible"
                  viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                >
                  <defs>
                    <linearGradient id="tempGradient" x1="0%" x2="0%" y1="0%" y2="100%">
                      <stop offset="0%" stopColor="#006783" stopOpacity="0.4" />
                      <stop offset="100%" stopColor="#006783" stopOpacity="0.0" />
                    </linearGradient>
                    <linearGradient id="seaIceGradient" x1="0%" x2="0%" y1="0%" y2="100%">
                      <stop offset="0%" stopColor="#00bca8" stopOpacity="0.4" />
                      <stop offset="100%" stopColor="#00bca8" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal Grid Lines & Y-Axis Labels */}
                  {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
                    const y = paddingTop + plotHeight * (1 - ratio);
                    const val =
                      activeChartTab === 'TEMPERATURE'
                        ? (minTemp + tempRange * ratio).toFixed(1)
                        : (minSeaIce + seaIceRange * ratio).toFixed(1);
                    const unit = activeChartTab === 'TEMPERATURE' ? '°C' : 'M km²';

                    return (
                      <g key={idx}>
                        <line
                          x1={paddingLeft}
                          y1={y}
                          x2={chartWidth - paddingRight}
                          y2={y}
                          stroke="#bec8ce"
                          strokeDasharray="3 3"
                          strokeWidth="0.8"
                          opacity="0.5"
                        />
                        <text
                          x={paddingLeft - 8}
                          y={y + 4}
                          textAnchor="end"
                          fill="#6e797e"
                          fontFamily="Inter"
                          fontSize="10"
                          fontWeight="500"
                        >
                          {val} {unit}
                        </text>
                      </g>
                    );
                  })}

                  {/* Area fill */}
                  {activeChartTab === 'TEMPERATURE' && tempAreaD && (
                    <path d={tempAreaD} fill="url(#tempGradient)" />
                  )}
                  {activeChartTab === 'SEA_ICE' && seaIceAreaD && (
                    <path d={seaIceAreaD} fill="url(#seaIceGradient)" />
                  )}

                  {/* Main Line Plot */}
                  {activeChartTab === 'TEMPERATURE' && tempPathD && (
                    <path
                      d={tempPathD}
                      fill="none"
                      stroke="#006783"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  )}
                  {activeChartTab === 'SEA_ICE' && seaIcePathD && (
                    <path
                      d={seaIcePathD}
                      fill="none"
                      stroke="#006b5f"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  )}

                  {/* Data Points with Hover Trigger */}
                  {(activeChartTab === 'TEMPERATURE' ? tempSvgPoints : seaIceSvgPoints).map(
                    (p, idx) => {
                      const isHovered = hoveredPointIndex === idx;
                      return (
                        <g
                          key={idx}
                          onMouseEnter={() => setHoveredPointIndex(idx)}
                          onMouseLeave={() => setHoveredPointIndex(null)}
                          className="cursor-pointer"
                        >
                          <circle
                            cx={p.x}
                            cy={p.y}
                            r={isHovered ? 6 : 4}
                            fill={activeChartTab === 'TEMPERATURE' ? '#006783' : '#006b5f'}
                            stroke="#ffffff"
                            strokeWidth="2"
                          />
                          {/* Tooltip on hover */}
                          {isHovered && (
                            <g>
                              <rect
                                x={p.x - 35}
                                y={p.y - 30}
                                width="70"
                                height="22"
                                rx="4"
                                fill="#081d30"
                              />
                              <text
                                x={p.x}
                                y={p.y - 15}
                                textAnchor="middle"
                                fill="#ffffff"
                                fontFamily="Inter"
                                fontSize="10"
                                fontWeight="600"
                              >
                                {p.val}{' '}
                                {activeChartTab === 'TEMPERATURE' ? '°C' : 'M km²'}
                              </text>
                            </g>
                          )}
                          {/* X-Axis Time Label */}
                          <text
                            x={p.x}
                            y={paddingTop + plotHeight + 18}
                            textAnchor="middle"
                            fill="#6e797e"
                            fontFamily="Inter"
                            fontSize="9"
                            fontWeight="500"
                          >
                            {p.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </text>
                        </g>
                      );
                    }
                  )}
                </svg>
              </div>

              {/* Chart Footer with Source Note & Demo Disclaimer */}
              <div className="pt-3 border-t border-outline-variant/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono text-secondary">
                <span className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[15px] text-primary">info</span>
                  <span>
                    {activeChartTab === 'TEMPERATURE'
                      ? 'Source: Automated High-Precision AWS Thermistor Payload • Simulated demo data'
                      : 'Source: Satellite Microwave Polar Cryosphere Derived Products • Simulated demo data'}
                  </span>
                </span>
                <span className="text-[10px] text-amber-800 bg-amber-100 px-2 py-0.5 rounded font-bold uppercase">
                  Simulated demo data
                </span>
              </div>
            </div>
          </div>

          {/* Side Column: All Polar Stations Directory (4 cols) */}
          <aside className="lg:col-span-4 flex flex-col gap-6">
            <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/30 shadow-xs flex flex-col gap-4 sticky top-28">
              <span className="font-mono text-xs uppercase tracking-widest text-secondary font-bold">
                Network Facilities Registry ({stations.length})
              </span>

              <div className="flex flex-col gap-3">
                {stations.map((st) => {
                  const isSelected = st.slug === selectedStationSlug;
                  const latest = st.readings[st.readings.length - 1];

                  return (
                    <div
                      key={st.slug}
                      onClick={() => setSelectedStationSlug(st.slug)}
                      className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col gap-2 ${
                        isSelected
                          ? 'bg-secondary-container/40 border-primary shadow-xs'
                          : 'bg-surface-container-low border-outline-variant/20 hover:bg-surface-container'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="font-bold text-on-surface">{st.name}</span>
                        <span
                          className={`font-bold ${
                            st.region === 'ANTARCTICA'
                              ? 'text-primary'
                              : st.region === 'ARCTIC'
                              ? 'text-tertiary'
                              : 'text-secondary'
                          }`}
                        >
                          {latest ? `${latest.temperatureCelsius.toFixed(1)}°C` : '--'}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[11px] font-mono text-secondary">
                        <span>{st.region}</span>
                        <span>{latest?.windDirection ? `${latest.windSpeedKnots}kt ${latest.windDirection}` : 'Nominal'}</span>
                      </div>

                      <div className="pt-2 border-t border-outline-variant/20 flex items-center justify-between">
                        <span className="text-[10px] text-outline font-mono">
                          Simulated demo data
                        </span>
                        <Link
                          href={`/stations/${st.slug}`}
                          className="text-primary hover:underline text-xs font-mono font-bold flex items-center gap-0.5"
                        >
                          <span>Open Station</span>
                          <span className="material-symbols-outlined text-[13px]">arrow_forward</span>
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
