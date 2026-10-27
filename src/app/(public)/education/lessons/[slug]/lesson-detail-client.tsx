'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface LessonDetailClientProps {
  lesson: {
    id: string;
    title: string;
    slug: string;
    track: string;
    moduleNumber: number;
    summary: string;
    contentMarkdown: string;
    simulationType: string | null;
    estimatedMinutes: number;
    dataDisclaimer: string;
  };
  nextLesson?: {
    title: string;
    slug: string;
    moduleNumber: number;
  } | null;
  activeDataset?: any;
}

export function LessonDetailClient({
  lesson,
  nextLesson,
  activeDataset,
}: LessonDetailClientProps) {
  // Simulator State: Condensation temperature between -50°C and -10°C
  const [temperature, setTemperature] = useState<number>(-28.0);

  // Dansgaard empirical relation: δ¹⁸O ≈ 0.695 * T - 21.34 ‰
  const computedDelta18O = Number((0.695 * temperature - 21.34).toFixed(2));
  // Deuterium excess correlation: δD ≈ 8 * δ¹⁸O + 10
  const computedDeltaD = Number((8 * computedDelta18O + 10).toFixed(1));
  // Methane baseline (ppb) based on temperature regime
  const computedCH4 = Number((620 + Math.max(0, (temperature + 50) * 2.8)).toFixed(1));

  // Determine paleoclimatic era benchmark
  let eraBenchmark = 'Late Mid-Holocene';
  let eraSubtext = 'Consistent with mild thermal stability in Queen Maud Land.';
  let clathrateAge = '~3,420 yr BP';

  if (temperature < -42) {
    eraBenchmark = 'Last Glacial Maximum (LGM)';
    eraSubtext = 'Extreme cold stage with heavy isotopic depletion and dense pack ice.';
    clathrateAge = '~18,500 yr BP';
  } else if (temperature < -34) {
    eraBenchmark = 'Early Holocene Thermal Inflection';
    eraSubtext = 'Rapid deglacial warming with elevated aerosol flux.';
    clathrateAge = '~8,400 yr BP';
  } else if (temperature < -24) {
    eraBenchmark = 'Late Mid-Holocene';
    eraSubtext = 'Consistent with mild thermal stability in Queen Maud Land.';
    clathrateAge = '~3,420 yr BP';
  } else if (temperature < -16) {
    eraBenchmark = 'Medieval Climate Anomaly';
    eraSubtext = 'Regional warming anomaly with firn boundary expansion.';
    clathrateAge = '~1,150 yr BP';
  } else {
    eraBenchmark = 'Contemporary Anthropocene Baseline';
    eraSubtext = 'Unprecedented modern industrial warming and ice shelf thinning.';
    clathrateAge = 'Present Day (0 yr BP)';
  }

  // Bar percentage for visual meter (min -56.09 to max -28.29)
  const barPercent = Math.min(
    100,
    Math.max(10, Math.round(((computedDelta18O - -56.09) / (-28.29 - -56.09)) * 100))
  );

  const resetSimulator = () => {
    setTemperature(-28.0);
  };

  const borehole = activeDataset?.boreholeProfile;

  return (
    <div className="w-full flex flex-col">
      {/* Top Breadcrumb & Lesson Masthead */}
      <section className="w-full bg-surface-container-low px-margin-mobile md:px-margin-tablet lg:px-margin py-8 border-b border-outline-variant/30">
        <div className="max-w-[1440px] mx-auto flex flex-col gap-6">
          {/* Breadcrumb Navigation */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-mono text-xs text-secondary">
            <Link href="/" className="hover:text-primary transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link href="/education" className="hover:text-primary transition-colors">
              Education
            </Link>
            <span>/</span>
            <span className="text-on-surface font-semibold truncate max-w-md">
              Module {lesson.moduleNumber}: {lesson.title}
            </span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-primary text-on-primary font-mono text-[11px] font-bold uppercase tracking-wider">
                  Module {lesson.moduleNumber} • {lesson.track.replace('_', ' ')}
                </span>
                <span className="text-xs font-mono text-secondary flex items-center gap-1">
                  <span className="material-symbols-outlined text-[15px]">schedule</span>
                  {lesson.estimatedMinutes} minutes
                </span>
                <span className="text-[10px] text-outline font-mono">
                  ({lesson.dataDisclaimer})
                </span>
              </div>
              <h1 className="font-headline-lg text-2xl md:text-4xl text-on-surface font-serif font-bold leading-tight">
                {lesson.title}
              </h1>
              <p className="font-body-md text-sm md:text-base text-on-surface-variant leading-relaxed">
                {lesson.summary}
              </p>
            </div>

            {/* Quick Next Module Trigger */}
            {nextLesson && (
              <Link
                href={`/education/lessons/${nextLesson.slug}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container-lowest hover:bg-surface-container-high border border-outline-variant/30 text-primary font-label-md text-xs font-semibold transition-colors shrink-0 shadow-xs"
              >
                <span>Next: Module {nextLesson.moduleNumber}</span>
                <span className="material-symbols-outlined text-[16px]">navigate_next</span>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Main Lesson Workspace */}
      <div className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin py-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* ========================================================= */}
          {/* LEFT COLUMN: STICKY SCIENTIFIC INDEX & ACTIVE SPECIMEN    */}
          {/* ========================================================= */}
          <aside className="lg:col-span-4 xl:col-span-3 flex flex-col gap-6">
            <div className="sticky top-28 bg-surface-container-low p-5 rounded-2xl border border-outline-variant/30 shadow-xs flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs uppercase tracking-widest text-secondary font-bold">
                  Curriculum Strata
                </span>
                <span className="px-2 py-0.5 rounded bg-surface-container-high text-primary font-mono text-[10px] font-bold">
                  {borehole?.coreCode || 'IND-BH-23'}
                </span>
              </div>

              <nav className="flex flex-col gap-1 text-xs">
                <a
                  href="#sintering-process"
                  className="flex items-center gap-2.5 p-2 rounded-lg bg-surface-container-lowest text-primary font-semibold shadow-xs"
                >
                  <span className="font-mono text-secondary">01</span>
                  <span>Sintering & Pore Close-Off</span>
                </a>
                <a
                  href="#stratigraphy-diagram"
                  className="flex items-center gap-2.5 p-2 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors"
                >
                  <span className="font-mono text-outline">02</span>
                  <span>Transition Horizon Stratigraphy</span>
                </a>
                <a
                  href="#fractionation-laser"
                  className="flex items-center gap-2.5 p-2 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors"
                >
                  <span className="font-mono text-outline">03</span>
                  <span>Oxygen Isotope (δ¹⁸O) Fractionation</span>
                </a>
                <a
                  href="#interactive-simulator"
                  className="flex items-center gap-2.5 p-2 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors"
                >
                  <span className="font-mono text-outline">04</span>
                  <span className="text-primary font-bold">Interactive δ¹⁸O Simulator</span>
                </a>
                <a
                  href="#field-dispatch"
                  className="flex items-center gap-2.5 p-2 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors"
                >
                  <span className="font-mono text-outline">05</span>
                  <span>Bharati Field Extraction Dispatch</span>
                </a>
                <a
                  href="#knowledge-assessment"
                  className="flex items-center gap-2.5 p-2 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors"
                >
                  <span className="font-mono text-outline">06</span>
                  <span>Knowledge Check Assessment</span>
                </a>
              </nav>

              {/* Active Specimen Card from Database */}
              <div className="bg-surface-container p-4 rounded-xl border border-outline-variant/30 flex flex-col gap-2">
                <div className="flex items-center gap-1.5 text-primary">
                  <span className="material-symbols-outlined text-[16px]">science</span>
                  <span className="font-mono text-[11px] uppercase tracking-wider font-bold">
                    Active Specimen
                  </span>
                </div>
                <div className="text-xs text-on-surface font-semibold">
                  Core ID: {borehole?.coreCode || 'IND-BH-2023-C04'}
                </div>
                <div className="font-mono text-[11px] text-secondary leading-tight">
                  Location: Larsemann Hills Blue Ice Trench<br />
                  Coordinates: 69°24′28″S, 76°11′14″E<br />
                  Depth: {borehole?.totalDepthMeters || 284.6} meters<br />
                  Vault Storage: -20.4°C (Goa Facility)
                </div>
                {activeDataset && (
                  <Link
                    href={`/repository/${activeDataset.slug}`}
                    className="text-primary hover:underline text-[10px] font-mono font-bold mt-1 flex items-center gap-1"
                  >
                    <span>View Repository Record</span>
                    <span className="material-symbols-outlined text-[12px]">arrow_forward</span>
                  </Link>
                )}
              </div>
            </div>
          </aside>

          {/* ========================================================= */}
          {/* RIGHT COLUMN: LESSON STRATA & INTERACTIVE SIMULATOR       */}
          {/* ========================================================= */}
          <div className="lg:col-span-8 xl:col-span-9 flex flex-col gap-10">
            {/* Section 1: The Sintering Process */}
            <article id="sintering-process" className="bg-surface-container-lowest p-6 md:p-8 rounded-2xl border border-outline-variant/30 shadow-xs space-y-4">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary" />
                <span className="font-mono text-xs text-primary font-bold uppercase tracking-wider">
                  Stratum 01 • Densification Dynamics
                </span>
              </div>
              <h2 className="font-headline-md text-2xl font-serif text-on-surface font-bold">
                The Sintering Process & Pore Close-Off Horizon
              </h2>
              <div className="prose prose-sm max-w-none text-on-surface-variant leading-relaxed space-y-3">
                <p>
                  When snow precipitates onto the Antarctic plateau, it forms an open porous matrix with an initial density of ~0.10 to 0.30 g/cm³. Over decades to centuries, accumulating snowfall exerts overburden pressure, driving mechanical compaction and recrystallization known as <strong>firn densification</strong>.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-4">
                  <div className="p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/20 flex flex-col gap-1">
                    <span className="font-mono text-[10px] uppercase text-secondary font-bold">1. Surface Snow</span>
                    <span className="font-headline-sm text-base font-bold text-on-surface">ρ ≈ 0.32 g/cm³</span>
                    <span className="text-[11px] text-secondary">Free air exchange with ambient atmosphere</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/20 flex flex-col gap-1">
                    <span className="font-mono text-[10px] uppercase text-secondary font-bold">2. Firn Column</span>
                    <span className="font-headline-sm text-base font-bold text-on-surface">ρ ≈ 0.55 g/cm³</span>
                    <span className="text-[11px] text-secondary">Interconnected channels; molecular diffusion</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/20 flex flex-col gap-1">
                    <span className="font-mono text-[10px] uppercase text-primary font-bold">3. Glacial Ice</span>
                    <span className="font-headline-sm text-base font-bold text-primary">ρ ≥ 0.83 g/cm³</span>
                    <span className="text-[11px] text-secondary">Pore close-off; discrete hermetic air bubbles</span>
                  </div>
                </div>
                <p>
                  At a critical bulk density of <strong>830 kg/m³</strong> (typically reached between 60m and 80m depth depending on surface accumulation rate), interstitial pores seal off. Air trapped below this horizon is isolated from the atmosphere, creating a sealed historical archive of past atmospheric composition.
                </p>
              </div>
            </article>

            {/* Section 2: Stratigraphy Diagram */}
            <article id="stratigraphy-diagram" className="bg-surface-container-lowest p-6 md:p-8 rounded-2xl border border-outline-variant/30 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-secondary" />
                  <span className="font-mono text-xs text-secondary font-bold uppercase tracking-wider">
                    Stratum 02 • Physical Profile
                  </span>
                </div>
                <span className="font-mono text-xs text-outline">Borehole IND-BH-2023-C04</span>
              </div>
              <h2 className="font-headline-md text-xl md:text-2xl font-serif text-on-surface font-bold">
                Transition Horizon Stratigraphy & Densification Profile
              </h2>

              {/* Dynamic SVG Firn Densification Vector Chart */}
              <div className="w-full bg-[#081d30] rounded-xl p-5 text-white flex flex-col gap-3">
                <div className="flex items-center justify-between text-xs font-mono text-[#72d2fa]">
                  <span>DEPTH STRATIGRAPHY (0m to 284m)</span>
                  <span>BULK DENSITY (kg/m³)</span>
                </div>
                <svg aria-label="Firn Densification Stratigraphy Diagram" className="w-full h-28 overflow-visible" viewBox="0 0 700 120">
                  <defs>
                    <linearGradient id="iceDensification" x1="0%" x2="100%" y1="0%" y2="0%">
                      <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
                      <stop offset="30%" stopColor="#cee1fc" stopOpacity="0.8" />
                      <stop offset="65%" stopColor="#72d2fa" stopOpacity="0.9" />
                      <stop offset="100%" stopColor="#006783" stopOpacity="1" />
                    </linearGradient>
                  </defs>
                  <rect fill="url(#iceDensification)" height="44" rx="6" width="700" x="0" y="24" />
                  <line stroke="#ffffff" strokeDasharray="3 3" strokeWidth="1.5" x1="210" x2="210" y1="12" y2="78" />
                  <line stroke="#3cddc7" strokeWidth="2.5" x1="470" x2="470" y1="12" y2="78" />
                  <text fill="#d1e4ff" fontFamily="Inter" fontSize="11" fontWeight="600" x="10" y="16">
                    Surface Snow (320 kg/m³)
                  </text>
                  <text fill="#d1e4ff" fontFamily="Inter" fontSize="11" fontWeight="600" x="220" y="16">
                    Firn Transition (550 kg/m³)
                  </text>
                  <text fill="#62fae3" fontFamily="Inter" fontSize="11" fontWeight="700" x="480" y="16">
                    Pore Close-Off: 830 kg/m³ (~72.4m)
                  </text>
                  <circle cx="90" cy="46" fill="#ffffff" r="4.5" />
                  <circle cx="160" cy="46" fill="#ffffff" r="3.5" />
                  <circle cx="320" cy="46" fill="#ffffff" r="2.5" />
                  <circle cx="530" cy="46" fill="#cee1fc" r="1.8" />
                  <circle cx="640" cy="46" fill="#cee1fc" r="1.5" />
                </svg>
                <div className="flex items-center justify-between text-[11px] font-mono text-white/70 border-t border-white/10 pt-2">
                  <span>Open Convection Zone</span>
                  <span>Molecular Diffusion Column</span>
                  <span className="text-[#3cddc7] font-bold">Hermetically Sealed Occlusion</span>
                </div>
              </div>
            </article>

            {/* Section 3: Oxygen Isotope Fractionation */}
            <article id="fractionation-laser" className="bg-surface-container-lowest p-6 md:p-8 rounded-2xl border border-outline-variant/30 shadow-xs space-y-4">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-tertiary" />
                <span className="font-mono text-xs text-tertiary font-bold uppercase tracking-wider">
                  Stratum 03 • Isotopic Geochemistry
                </span>
              </div>
              <h2 className="font-headline-md text-2xl font-serif text-on-surface font-bold">
                Oxygen Isotope Rayleigh Fractionation (δ¹⁸O / δD)
              </h2>
              <div className="prose prose-sm max-w-none text-on-surface-variant leading-relaxed space-y-3">
                <p>
                  As warm oceanic vapor masses travel toward high polar latitudes, moisture repeatedly condenses and rains out. Because heavy water molecules (H₂¹⁸O and HD¹⁶O) have a lower vapor pressure, they condense preferentially during poleward transport. This progressive depletion—known as <strong>Rayleigh fractionation</strong>—means snow falling at polar sites is strongly depleted in ¹⁸O.
                </p>
                <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/20 font-mono text-xs text-on-surface space-y-1">
                  <div className="text-secondary font-bold uppercase">Dansgaard Empirical Paleotemperature Equation:</div>
                  <div className="text-sm font-bold text-primary">
                    δ¹⁸O ≈ 0.695 × T(°C) - 21.34 ‰ (VSMOW)
                  </div>
                  <div className="text-[11px] text-outline">
                    Valid across coastal East Antarctica (R² = 0.984). Calibrated against Picarro L2130-i CRDS analyzer.
                  </div>
                </div>
              </div>
            </article>

            {/* ========================================================= */}
            {/* SECTION 4: INTERACTIVE δ¹⁸O PALEOTEMPERATURE SIMULATOR     */}
            {/* ========================================================= */}
            <article
              id="interactive-simulator"
              className="bg-surface-container-lowest p-6 md:p-8 rounded-2xl border-2 border-primary/40 shadow-md space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-outline-variant/30">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-tertiary text-on-tertiary font-mono text-[10px] font-bold uppercase">
                      Interactive Simulator
                    </span>
                    <span className="font-mono text-xs text-primary font-bold">
                      NCPOR Ice Core Metrology
                    </span>
                  </div>
                  <h3 className="font-headline-md text-xl md:text-2xl font-serif text-on-surface font-bold mt-1">
                    δ¹⁸O Paleotemperature & Isotope Simulator
                  </h3>
                  <p className="font-body-sm text-xs text-secondary mt-0.5">
                    Adjust the mean annual surface condensation temperature to observe how isotopic fractionation alters ice core records.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={resetSimulator}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container text-xs font-mono font-semibold text-secondary hover:text-on-surface hover:bg-surface-container-high transition-colors shrink-0"
                >
                  <span className="material-symbols-outlined text-[15px]">restart_alt</span>
                  <span>Reset Model</span>
                </button>
              </div>

              {/* Slider Control Container */}
              <div className="bg-surface-container-low p-6 rounded-2xl border border-outline-variant/30 flex flex-col gap-5">
                <div className="flex items-center justify-between">
                  <label htmlFor="temp-slider" className="font-label-lg text-sm text-on-surface font-bold">
                    Mean Annual Condensation Temperature (T):
                  </label>
                  <div className="flex items-baseline gap-1 font-mono">
                    <span className="font-headline-sm text-2xl font-bold text-primary">
                      {temperature.toFixed(1)}
                    </span>
                    <span className="text-sm font-semibold text-secondary">°C</span>
                  </div>
                </div>

                {/* Range Input Slider */}
                <input
                  id="temp-slider"
                  type="range"
                  min="-50"
                  max="-10"
                  step="0.5"
                  value={temperature}
                  onChange={(e) => setTemperature(parseFloat(e.target.value))}
                  className="w-full h-3 bg-surface-container-highest rounded-lg appearance-none cursor-pointer accent-primary"
                />

                <div className="flex justify-between font-mono text-[11px] text-secondary px-1">
                  <span>-50°C (Inland Plateau / Dome Fuji)</span>
                  <span>-30°C (Maitri Permafrost Oasis)</span>
                  <span>-10°C (Coastal Bharati / Larsemann)</span>
                </div>
              </div>

              {/* Real-time Dynamic Outputs Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Result 1: δ¹⁸O */}
                <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant/20 flex flex-col justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase text-secondary font-bold">
                    Computed δ¹⁸O (VSMOW)
                  </span>
                  <div>
                    <span className="font-headline-md text-2xl font-bold text-on-surface font-mono">
                      {computedDelta18O.toFixed(2)}
                    </span>
                    <span className="text-sm font-mono text-secondary ml-1">‰</span>
                  </div>
                  <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all duration-300 rounded-full"
                      style={{ width: `${barPercent}%` }}
                    />
                  </div>
                </div>

                {/* Result 2: Paleoclimatic Era */}
                <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant/20 flex flex-col justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase text-secondary font-bold">
                    Paleoclimatic Era Benchmark
                  </span>
                  <div>
                    <span className="font-headline-sm text-base md:text-lg font-bold text-primary font-serif block">
                      {eraBenchmark}
                    </span>
                  </div>
                  <p className="text-[11px] text-on-surface-variant leading-tight">
                    {eraSubtext}
                  </p>
                </div>

                {/* Result 3: Clathrate Age & Methane */}
                <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant/20 flex flex-col justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase text-secondary font-bold">
                    Air Gap Clathrate Age & CH₄
                  </span>
                  <div>
                    <span className="font-headline-md text-xl font-bold text-on-surface font-mono block">
                      {clathrateAge}
                    </span>
                    <span className="font-mono text-xs text-secondary">
                      CH₄: {computedCH4} ppb | δD: {computedDeltaD} ‰
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-tertiary font-bold flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">verified</span>
                    Empirical Dansgaard Relation Validated
                  </span>
                </div>
              </div>

              {/* Research Disclaimer Note */}
              <div className="pt-3 border-t border-outline-variant/20 flex items-center gap-2 text-xs font-mono text-secondary">
                <span className="material-symbols-outlined text-[16px] text-primary">info</span>
                <span>Simplified illustrative model for learning, not for research use.</span>
              </div>
            </article>

            {/* Section 5: Field Dispatch Callout */}
            <article id="field-dispatch" className="bg-surface-container-high p-6 md:p-8 rounded-2xl border border-outline-variant/30 flex flex-col md:flex-row gap-6 items-start">
              <div className="w-14 h-14 rounded-2xl bg-secondary text-on-secondary flex items-center justify-center shrink-0 shadow-sm">
                <span className="material-symbols-outlined text-[30px]">snowshoeing</span>
              </div>
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                  <span className="px-2.5 py-0.5 rounded bg-primary text-on-primary font-bold uppercase">
                    Field Dispatch
                  </span>
                  <span className="font-bold text-on-surface">Dr. Arvind Saxena</span>
                  <span className="text-outline">•</span>
                  <span className="text-secondary">Chief Glaciologist, 43rd Indian Antarctic Expedition</span>
                </div>
                <blockquote className="font-serif italic text-base md:text-lg text-on-surface leading-snug">
                  &ldquo;At the 74.2-meter horizon in the Larsemann Hills blue ice trench, extracting brittle ice without micro-fracturing requires strict thermodynamic patience. If the core warms even three degrees upon surface transit, the internal gas pressure can explode the sample along its basal planes.&rdquo;
                </blockquote>
                <p className="font-body-sm text-xs text-on-surface-variant">
                  Dispatched from Bharati Station Cryo-Container Unit 02. External temperature: -28.4°C. Cores are immediately vacuum-sealed at -50°C and transported aboard icebreaker <em>R/V Vasily Golovnin</em> back to the National Ice Core Laboratory in Vasco da Gama, Goa.
                </p>
              </div>
            </article>

            {/* Section 6: Knowledge Assessment Callout */}
            <article id="knowledge-assessment" className="bg-[#081d30] text-inverse-on-surface p-8 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-6 shadow-md">
              <div className="flex flex-col gap-2 max-w-xl">
                <span className="font-mono text-xs text-tertiary-fixed uppercase font-bold tracking-wider">
                  Module 01 Assessment
                </span>
                <h3 className="font-display-xl text-2xl font-serif text-inverse-on-surface font-normal">
                  Ready to test your comprehension?
                </h3>
                <p className="text-xs md:text-sm text-inverse-on-surface/80">
                  Assess your understanding of ice core densification, stable isotopes, and polar station logistics in the interactive 5-question Polar Comprehension Quiz (Demo).
                </p>
              </div>
              <Link
                href="/education/quiz"
                className="px-6 py-3.5 rounded-xl bg-primary-fixed-dim hover:bg-white text-on-primary-fixed font-label-lg font-bold transition-all shadow-md shrink-0 flex items-center gap-2"
              >
                <span>Take the Quiz</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </Link>
            </article>
          </div>
        </div>
      </div>
    </div>
  );
}
