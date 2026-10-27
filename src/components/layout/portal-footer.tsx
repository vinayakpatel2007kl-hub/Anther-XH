import React from 'react';
import Link from 'next/link';

export function PortalFooter() {
  return (
    <footer className="w-full bg-[#081d30] text-secondary-fixed border-t border-primary-fixed/20 mt-auto">
      {/* Top Banner: Antarctic Treaty Art. III Compliance */}
      <div className="border-b border-primary-fixed/15 bg-[#061625] py-4 px-margin-mobile md:px-margin-tablet lg:px-margin">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-lg bg-tertiary/20 border border-tertiary-fixed/30 flex items-center justify-center text-tertiary-fixed">
              <span className="material-symbols-outlined text-[18px]">policy</span>
            </span>
            <div className="flex flex-col">
              <span className="font-label-sm uppercase tracking-wider text-primary-fixed font-bold">
                Designed for Antarctic Treaty Article III §1(c) Open-Data Principles (Demo)
              </span>
              <span className="font-body-sm text-[12px] text-secondary-fixed-dim">
                Designed to demonstrate open data sharing principles inspired by international SCAR recommendations and the Antarctic Treaty.
              </span>
            </div>
          </div>
          <div className="flex items-center gap-4 text-data-tabular text-[12px]">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#0B1F33] border border-primary-container/30 text-primary-fixed">
              <span className="w-1.5 h-1.5 rounded-full bg-tertiary-container animate-pulse" />
              Goa Cryo-Vault: -20.4°C (Nominal)
            </span>
            <span className="px-2 py-0.5 rounded bg-error-container/20 text-[#ffdad6] text-[11px] font-semibold uppercase">
              Simulated demo data
            </span>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-12">
          {/* Col 1 & 2: Institutional Brand */}
          <div className="lg:col-span-2 flex flex-col items-start gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-on-primary shadow-sm">
                <span className="material-symbols-outlined text-[24px]">explore</span>
              </div>
              <div className="flex flex-col">
                <span className="font-headline-sm text-headline-sm text-on-primary tracking-tight">
                  AntherXH
                </span>
                <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary-fixed font-semibold">
                  NCPOR · Ministry of Earth Sciences
                </span>
              </div>
            </div>
            <p className="font-body-sm text-secondary-fixed-dim max-w-md leading-relaxed">
              India’s integrated digital polar knowledge repository and cryogenic archival operating system. Serving continuous data streams from Antarctica, the Arctic, and the Himalayas since 1981.
            </p>
            <div className="p-3 rounded-lg bg-surface-container-low/10 border border-primary-fixed/15 text-[11px] text-secondary-fixed-dim leading-normal">
              <strong className="text-primary-fixed">Data Transparency Note:</strong> All telemetry and records shown are sample content for demonstration and research simulation purposes.
            </div>
          </div>

          {/* Col 3: Repositories */}
          <div className="flex flex-col gap-3">
            <span className="font-label-sm uppercase tracking-wider text-primary-fixed font-bold">
              Scientific Repositories
            </span>
            <Link href="/repository" className="font-body-sm hover:text-on-primary transition-colors">
              All Polar Datasets
            </Link>
            <Link href="/repository?category=ICE_CORES" className="font-body-sm hover:text-on-primary transition-colors">
              Ice Core Stratigraphy Vault
            </Link>
            <Link href="/repository?category=OCEANOGRAPHY" className="font-body-sm hover:text-on-primary transition-colors">
              IndARC Ocean Moorings
            </Link>
            <Link href="/repository?category=METEOROLOGY" className="font-body-sm hover:text-on-primary transition-colors">
              Antarctic Meteorology
            </Link>
            <Link href="/repository?type=REPORT" className="font-body-sm hover:text-on-primary transition-colors">
              Scientific Expedition Reports (Demo)
            </Link>
          </div>

          {/* Col 4: Operations & Stations */}
          <div className="flex flex-col gap-3">
            <span className="font-label-sm uppercase tracking-wider text-primary-fixed font-bold">
              Field Operations
            </span>
            <Link href="/stations" className="font-body-sm hover:text-on-primary transition-colors">
              Bharati Station (Larsemann)
            </Link>
            <Link href="/stations" className="font-body-sm hover:text-on-primary transition-colors">
              Maitri Station (Schirmacher)
            </Link>
            <Link href="/stations" className="font-body-sm hover:text-on-primary transition-colors">
              Himadri Station (Ny-Ålesund)
            </Link>
            <Link href="/expeditions" className="font-body-sm hover:text-on-primary transition-colors">
              43-ISEA Antarctic Expedition
            </Link>
            <Link href="/expeditions" className="font-body-sm hover:text-on-primary transition-colors">
              R/V Vasily Golovnin Tracking
            </Link>
          </div>

          {/* Col 5: Governance & AI */}
          <div className="flex flex-col gap-3">
            <span className="font-label-sm uppercase tracking-wider text-primary-fixed font-bold">
              Governance & AI
            </span>
            <Link href="/ask-antherxh" className="font-body-sm hover:text-on-primary transition-colors flex items-center gap-1.5">
              <span>Ask AntherXH AI</span>
              <span className="px-1.5 py-0.2 rounded text-[9px] uppercase font-bold bg-tertiary-container text-on-tertiary-container">
                AI
              </span>
            </Link>
            <Link href="/media" className="font-body-sm hover:text-on-primary transition-colors">
              Polar Media Hub & Dispatches
            </Link>
            <Link href="/education" className="font-body-sm hover:text-on-primary transition-colors">
              Smart Polar Education Hub
            </Link>
            <Link href="/login" className="font-body-sm hover:text-on-primary transition-colors">
              Researcher Clearance Portal
            </Link>
            <Link href="/admin" className="font-body-sm text-tertiary-fixed hover:underline">
              Curatorial Dashboard (Admin)
            </Link>
          </div>
        </div>

        {/* Bottom Baseline Bar */}
        <div className="pt-8 border-t border-primary-fixed/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12px] text-secondary-fixed-dim">
          <span>
            © {new Date().getFullYear()} AntherXH Prototype — SIH 2026 Polar Knowledge Platform.
          </span>
          <div className="flex items-center gap-4">
            <span>Antarctic Treaty System</span>
            <span>•</span>
            <span>SCAR Data-Sharing Principles</span>
            <span>•</span>
            <span>Designed with MeitY Security Guidelines</span>
          </div>
        </div>
      </div>

      {/* SIH 2026 Prototype Compliance Footer Banner */}
      <div className="w-full bg-[#040e17] border-t border-primary-fixed/20 py-3.5 px-4 text-center">
        <p className="max-w-4xl mx-auto font-mono text-[11px] sm:text-xs text-primary-fixed/90 leading-relaxed font-medium">
          Prototype built for Smart India Hackathon 2026 (PS 26063). Not an official NCPOR or Ministry of Earth Sciences website. All data is sample or simulated content.
        </p>
      </div>
    </footer>
  );
}
