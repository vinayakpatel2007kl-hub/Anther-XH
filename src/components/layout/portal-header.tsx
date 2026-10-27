'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface TelemetryStation {
  name: string;
  temp: string;
  wind?: string;
  note?: string;
}

interface PortalHeaderProps {
  telemetry?: TelemetryStation[];
}

export function PortalHeader({ telemetry }: PortalHeaderProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const defaultTelemetry: TelemetryStation[] = [
    { name: 'BHARATI', temp: '-28.4°C', wind: '34 kt SE' },
    { name: 'MAITRI', temp: '-19.1°C', wind: '18 kt E' },
    { name: 'HIMADRI', temp: '-4.2°C', note: 'Kongsfjorden Calm' },
    { name: 'INDARC', temp: '-1.8°C', note: '192m Submerged' },
  ];

  const stations = telemetry && telemetry.length > 0 ? telemetry : defaultTelemetry;

  const navLinks = [
    { label: 'Explore', href: '/' },
    { label: 'Repository', href: '/repository' },
    { label: 'Expeditions', href: '/expeditions' },
    { label: 'Stations', href: '/stations' },
    { label: 'Data Hub', href: '/cryo-data-hub' },
    { label: 'Education', href: '/education' },
    { label: 'Media Hub', href: '/media' },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
      {/* Top Utility Telemetry Strip */}
      <div className="bg-[#081d30] text-primary-fixed text-data-tabular border-b border-primary-fixed/15 py-1 px-margin-mobile md:px-margin-tablet lg:px-margin">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-y-1 text-[11px] font-data-tabular">
          <div className="flex items-center gap-3 overflow-x-auto whitespace-nowrap py-0.5">
            <span className="inline-flex items-center gap-1.5 font-label-sm uppercase tracking-wider text-tertiary-fixed font-semibold">
              <span className="w-2 h-2 rounded-full bg-tertiary-container animate-ping" />
              LIVE POLAR TELEMETRY
            </span>
            <span className="text-primary-fixed/30">•</span>
            <span className="px-1.5 py-0.2 rounded bg-tertiary-container/20 text-tertiary-fixed text-[10px] uppercase font-bold">
              Simulated demo data
            </span>
            {stations.map((st, i) => (
              <React.Fragment key={st.name}>
                <span className="text-primary-fixed/30 hidden sm:inline">•</span>
                <span className="font-mono text-[11px] hidden sm:inline">
                  {st.name}: <strong className="text-on-primary">{st.temp}</strong>
                  {st.wind ? ` | ${st.wind}` : st.note ? ` | ${st.note}` : ''}
                </span>
              </React.Fragment>
            ))}
          </div>
          <div className="hidden lg:flex items-center gap-3 font-label-sm text-secondary-fixed-dim">
            <span>SIH 2026 PROTOTYPE</span>
            <span className="text-primary-fixed/30">•</span>
            <span>PS 26063</span>
            <span className="text-primary-fixed/30">•</span>
            <span className="text-tertiary-fixed">DEMO POLAR KNOWLEDGE NODE</span>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="h-20 max-w-[1440px] mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin flex items-center justify-between">
        {/* Brand Logo */}
        <div className="flex items-center gap-space-lg">
          <Link href="/" className="flex items-center gap-space-sm group">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-on-primary shadow-sm group-hover:bg-primary/95 transition-all">
              <span className="material-symbols-outlined text-[24px]">explore</span>
            </div>
            <div className="flex flex-col">
              <span className="font-headline-sm text-headline-sm text-on-surface tracking-tight group-hover:text-primary transition-colors">
                AntherXH
              </span>
              <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary font-semibold">
                Polar Science Portal (Demo)
              </span>
            </div>
          </Link>

          <div className="hidden lg:block h-6 w-px bg-outline-variant/40 ml-space-xs" />

          {/* Desktop Navigation Links */}
          <nav className="hidden xl:flex items-center gap-space-xs">
            {navLinks.map((link) => {
              const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`font-label-lg text-label-lg px-space-md py-space-sm rounded-lg transition-colors ${
                    isActive
                      ? 'bg-surface-container-high text-primary font-semibold'
                      : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            {/* Ask AntherXH AI Assistant Link with AI badge */}
            <Link
              href="/ask-antherxh"
              className={`font-label-lg text-label-lg px-space-md py-space-sm rounded-lg transition-colors inline-flex items-center gap-1.5 ${
                pathname.startsWith('/ask-antherxh')
                  ? 'bg-secondary-container text-on-secondary-fixed font-semibold'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              <span>Ask AntherXH</span>
              <span className="px-1.5 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider bg-tertiary-container text-on-tertiary-container flex items-center gap-0.5">
                <span className="material-symbols-outlined text-[11px]">auto_awesome</span>
                AI
              </span>
            </Link>
          </nav>
        </div>

        {/* Right Action Cluster */}
        <div className="flex items-center gap-space-md">
          {/* Quick Search trigger */}
          <Link
            href="/repository"
            aria-label="Search portal archive"
            className="w-9 h-9 flex items-center justify-center rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">search</span>
          </Link>

          {/* Researcher ID / Login */}
          <Link
            href="/login"
            className="hidden sm:inline-flex items-center font-label-md text-label-md px-space-md py-space-sm rounded-lg bg-surface-container-high text-on-surface hover:bg-surface-variant transition-colors"
          >
            Researcher ID
          </Link>

          {/* Admin / Avatar shortcut */}
          <Link
            href="/admin"
            title="Curatorial Operations Dashboard"
            aria-label="Curatorial Operations Dashboard"
            className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-on-primary hover:opacity-90 transition-opacity"
          >
            <span className="material-symbols-outlined text-[18px]">person</span>
          </Link>

          {/* Mobile Menu Hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="xl:hidden w-9 h-9 flex items-center justify-center rounded-lg text-on-surface hover:bg-surface-container"
            aria-label="Toggle Navigation Menu"
          >
            <span className="material-symbols-outlined text-[24px]">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-surface-container-lowest border-t border-outline-variant/30 px-margin-mobile py-4 shadow-lg animate-in slide-in-from-top-2">
          <nav className="flex flex-col gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="font-label-lg px-3 py-2 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/ask-antherxh"
              onClick={() => setMobileMenuOpen(false)}
              className="font-label-lg px-3 py-2 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container flex items-center justify-between"
            >
              <span>Ask AntherXH AI</span>
              <span className="px-1.5 py-0.5 rounded text-[10px] uppercase font-bold bg-tertiary-container text-on-tertiary-container">
                AI
              </span>
            </Link>
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="font-label-lg px-3 py-2 mt-2 rounded-lg bg-surface-container-high text-on-surface text-center"
            >
              Institutional Login / Clearance ID
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
