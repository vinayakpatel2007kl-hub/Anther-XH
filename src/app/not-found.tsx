import React from 'react';
import Link from 'next/link';
import { PortalHeader } from '@/components/layout/portal-header';
import { PortalFooter } from '@/components/layout/portal-footer';

export const metadata = {
  title: '404 - Coordinates Not Found | AntherXH Polar Science Portal',
  description: 'The requested polar dataset, stratigraphy record, or dispatch was not found in the repository.',
};

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex flex-col text-on-surface antialiased">
      <PortalHeader />

      <main className="flex-1 flex items-center justify-center px-4 py-20 pt-32">
        <div className="max-w-xl w-full text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-fixed/20 border border-primary-fixed/30 text-primary-fixed text-xs font-mono font-bold tracking-widest uppercase">
            <span className="w-2 h-2 rounded-full bg-tertiary animate-pulse" />
            Polar Coordinates Unresolved
          </div>

          <div className="relative">
            <span className="font-headline-lg text-8xl sm:text-9xl font-serif font-black text-outline-variant/30 select-none block">
              404
            </span>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="material-symbols-outlined text-primary text-6xl opacity-90">
                explore_off
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <h1 className="font-headline-md text-2xl sm:text-3xl font-serif font-bold text-on-surface">
              Archival Record or Strata Not Found
            </h1>
            <p className="text-secondary text-sm max-w-md mx-auto leading-relaxed">
              The polar borehole record, station telemetry path, or publication coordinate you requested does not exist in the AntherXH cryogenic repository.
            </p>
          </div>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/repository"
              className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-on-primary font-label-md font-bold text-xs flex items-center gap-2 shadow-md transition-all"
            >
              <span className="material-symbols-outlined text-[18px]">inventory_2</span>
              <span>Search Repository</span>
            </Link>

            <Link
              href="/"
              className="px-5 py-2.5 rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label-md font-bold text-xs flex items-center gap-2 border border-outline-variant/30 transition-all"
            >
              <span className="material-symbols-outlined text-[18px]">home</span>
              <span>Return Home</span>
            </Link>

            <Link
              href="/ask-antherxh"
              className="px-5 py-2.5 rounded-xl bg-tertiary-fixed text-on-tertiary-fixed hover:bg-tertiary-fixed/90 font-label-md font-bold text-xs flex items-center gap-2 transition-all"
            >
              <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
              <span>Ask AI Assistant</span>
            </Link>
          </div>

          <div className="pt-6 border-t border-outline-variant/20 text-xs text-outline font-mono">
            Antarctic Treaty Article III Principles (Demo Prototype) • Ref: ERR_POLAR_NOT_FOUND
          </div>
        </div>
      </main>

      <PortalFooter />
    </div>
  );
}
