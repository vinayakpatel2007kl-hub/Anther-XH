'use client';

import React, { useState } from 'react';

interface StrataLayer {
  depth: number;
  ageBp: number;
  d18O: number;
  dD: number;
  ch4Ppb: number;
  dustPpm: number;
  notes: string;
}

interface StratigraphyInspectorProps {
  layers: StrataLayer[];
  coreCode: string;
}

export function StratigraphyInspector({ layers, coreCode }: StratigraphyInspectorProps) {
  const [selectedLayerIndex, setSelectedLayerIndex] = useState(2); // Default to 74.2m layer
  const [selectedChannel, setSelectedChannel] = useState<'d18O' | 'ch4' | 'dust'>('d18O');

  const selectedLayer = layers[selectedLayerIndex] || layers[0];

  return (
    <div className="w-full rounded-2xl bg-surface-container-lowest border border-outline-variant/40 shadow-xs p-6 flex flex-col gap-6">
      {/* Viewer Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-outline-variant/30 pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded bg-primary/10 text-primary font-label-sm uppercase font-semibold text-xs">
              Continuous Flow Analysis (CFA)
            </span>
            <span className="text-secondary text-xs">• Picarro L2130-i CRDS</span>
          </div>
          <h3 className="font-headline-md text-headline-md text-on-surface font-serif">
            Continuous Isotope &amp; Paleoclimate Horizon Profiler
          </h3>
        </div>

        {/* Channel Selector */}
        <div className="flex items-center gap-1.5 bg-surface-container-low p-1 rounded-xl text-xs font-label-md">
          <span className="text-outline uppercase font-semibold px-2">Channel:</span>
          <button
            type="button"
            onClick={() => setSelectedChannel('d18O')}
            className={`px-3 py-1.5 rounded-lg transition-colors font-bold ${
              selectedChannel === 'd18O'
                ? 'bg-primary text-on-primary shadow-xs'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            δ¹⁸O (‰)
          </button>
          <button
            type="button"
            onClick={() => setSelectedChannel('ch4')}
            className={`px-3 py-1.5 rounded-lg transition-colors font-bold ${
              selectedChannel === 'ch4'
                ? 'bg-primary text-on-primary shadow-xs'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            CH₄ (ppb)
          </button>
          <button
            type="button"
            onClick={() => setSelectedChannel('dust')}
            className={`px-3 py-1.5 rounded-lg transition-colors font-bold ${
              selectedChannel === 'dust'
                ? 'bg-primary text-on-primary shadow-xs'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Dust (ppm)
          </button>
        </div>
      </div>

      {/* Main Interactive Graph & Strata Column Visualizer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Interactive Strata Core Stick (3 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-2">
          <span className="font-label-sm text-outline uppercase tracking-wider text-xs font-semibold">
            Select Core Stratum Horizon
          </span>
          <div className="flex flex-col gap-2">
            {layers.map((layer, idx) => {
              const isSelected = selectedLayerIndex === idx;
              return (
                <button
                  key={layer.depth}
                  type="button"
                  onClick={() => setSelectedLayerIndex(idx)}
                  className={`flex items-center justify-between p-3 rounded-xl border text-left transition-all ${
                    isSelected
                      ? 'bg-primary-fixed/30 border-primary shadow-xs ring-1 ring-primary'
                      : 'bg-surface-container-low border-outline-variant/30 hover:bg-surface-container'
                  }`}
                >
                  <div className="flex flex-col">
                    <span className="font-label-md font-semibold text-on-surface text-sm">
                      {layer.depth}m Depth
                    </span>
                    <span className="text-[11px] text-secondary font-data-tabular">
                      {layer.ageBp.toLocaleString()} cal yr BP
                    </span>
                  </div>
                  <div className="flex flex-col text-right font-data-tabular">
                    <span className="font-bold text-primary text-sm">
                      {selectedChannel === 'd18O'
                        ? `${layer.d18O}‰`
                        : selectedChannel === 'ch4'
                        ? `${layer.ch4Ppb} ppb`
                        : `${layer.dustPpm} ppm`}
                    </span>
                    <span className="text-[10px] text-outline font-semibold uppercase">
                      Horizon #{idx + 1}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Detailed Horizon Analytical Readout (8 cols) */}
        <div className="lg:col-span-8 flex flex-col justify-between rounded-xl bg-surface-container-low/70 border border-outline-variant/30 p-6">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-outline-variant/30 pb-3">
              <div>
                <span className="text-[11px] font-label-sm uppercase tracking-wider text-primary font-bold">
                  Target Analytical Horizon
                </span>
                <h4 className="font-headline-md text-headline-md text-on-surface font-serif mt-0.5">
                  Depth: {selectedLayer.depth} meters ({selectedLayer.ageBp.toLocaleString()} cal yr BP)
                </h4>
              </div>
              <span className="px-2.5 py-1 rounded bg-[#0B1F33] text-on-primary font-data-tabular text-xs font-semibold border-l-2 border-tertiary-container">
                {coreCode}
              </span>
            </div>

            {/* Scientific Explanation & Stratum Note */}
            <div className="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs">
              <span className="font-label-sm uppercase tracking-wider text-outline text-[11px] font-bold block mb-1">
                Paleoclimatic Inscription &amp; Stratigraphic Horizon Note
              </span>
              <p className="font-body-md text-on-surface leading-relaxed">
                {selectedLayer.notes}
              </p>
            </div>

            {/* Multi-parameter Readout Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-lg bg-surface-container-lowest border border-outline-variant/30 font-data-tabular">
                <span className="text-[10px] uppercase font-bold text-outline block">δ¹⁸O Isotope</span>
                <strong className="text-primary text-lg">{selectedLayer.d18O} ‰</strong>
                <span className="text-[10px] text-secondary block mt-0.5">VSMOW Standard</span>
              </div>

              <div className="p-3 rounded-lg bg-surface-container-lowest border border-outline-variant/30 font-data-tabular">
                <span className="text-[10px] uppercase font-bold text-outline block">δD Deuterium</span>
                <strong className="text-secondary text-lg">{selectedLayer.dD} ‰</strong>
                <span className="text-[10px] text-secondary block mt-0.5">Continuous CFA</span>
              </div>

              <div className="p-3 rounded-lg bg-surface-container-lowest border border-outline-variant/30 font-data-tabular">
                <span className="text-[10px] uppercase font-bold text-outline block">CH₄ Methane</span>
                <strong className="text-tertiary text-lg">{selectedLayer.ch4Ppb} ppb</strong>
                <span className="text-[10px] text-secondary block mt-0.5">Trapped Firn Air</span>
              </div>

              <div className="p-3 rounded-lg bg-surface-container-lowest border border-outline-variant/30 font-data-tabular">
                <span className="text-[10px] uppercase font-bold text-outline block">Insoluble Dust</span>
                <strong className="text-[#9a5c00] text-lg">{selectedLayer.dustPpm} ppm</strong>
                <span className="text-[10px] text-secondary block mt-0.5">Micro-particles</span>
              </div>
            </div>
          </div>

          <div className="pt-4 mt-6 border-t border-outline-variant/30 flex flex-wrap items-center justify-between text-xs text-secondary font-data-tabular">
            <span>Precision: ±0.05‰ (δ¹⁸O) • ±0.8‰ (δD) via Laser Ring-Down</span>
            <span className="text-tertiary font-semibold">Simulated demo data</span>
          </div>
        </div>
      </div>
    </div>
  );
}
