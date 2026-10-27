'use client';

import React from 'react';
import Link from 'next/link';
import { signOut } from 'next-auth/react';

interface AccessDeniedProps {
  user: {
    name?: string | null;
    email?: string | null;
    role?: string;
    clearanceTier?: string;
  };
}

export function AccessDenied({ user }: AccessDeniedProps) {
  return (
    <div className="min-h-screen bg-background font-body-md text-on-surface flex flex-col justify-between">
      {/* Top Banner */}
      <header className="w-full bg-[#081d30] text-primary-fixed border-b border-primary-fixed/15 py-2 px-margin-mobile md:px-margin-tablet lg:px-margin">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between text-xs font-data-tabular">
          <div className="flex items-center gap-2 text-error">
            <span className="w-2 h-2 rounded-full bg-error animate-ping" />
            <span className="font-semibold uppercase tracking-wider text-[11px]">
              Access Authorization Intercepted
            </span>
          </div>
          <span className="text-secondary-fixed-dim">
            MoES Cryosphere Regulatory Protocol Art. III §1(c)
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-xl rounded-2xl bg-surface-container-lowest border border-error/20 shadow-2xl p-8 md:p-10 flex flex-col items-center text-center">
          {/* Security Shield Icon */}
          <div className="w-20 h-20 rounded-2xl bg-error-container text-error flex items-center justify-center mb-6 shadow-md">
            <span className="material-symbols-outlined text-[44px]">gpp_maybe</span>
          </div>

          {/* Heading */}
          <span className="px-3 py-1 rounded-full bg-error/10 text-error font-label-sm text-[11px] font-bold uppercase tracking-wider mb-3">
            Insufficient Security Clearance
          </span>
          <h1 className="font-headline-lg text-2xl md:text-3xl font-serif text-on-surface font-semibold">
            Curatorial Operations Restricted
          </h1>

          {/* Explanation */}
          <p className="font-body-md text-secondary mt-3 text-sm leading-relaxed max-w-md">
            Access to the NCPOR Curatorial Operations Dashboard, batch ingestion pipeline, and treaty audit controls requires institutional <strong className="text-on-surface">ADMIN</strong> or <strong className="text-on-surface">CURATOR</strong> clearance.
          </p>

          {/* Current User Clearance Card */}
          <div className="w-full mt-6 p-4 rounded-xl bg-surface-container-low border border-outline-variant/30 flex flex-col gap-2 text-xs font-data-tabular text-left">
            <div className="flex items-center justify-between pb-2 border-b border-outline-variant/20">
              <span className="text-outline uppercase text-[10px] font-semibold">Current Account</span>
              <strong className="text-on-surface">{user.name || 'Anonymous User'}</strong>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-outline uppercase text-[10px] font-semibold">Institutional Email</span>
              <span className="text-secondary font-mono">{user.email || 'Unspecified'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-outline uppercase text-[10px] font-semibold">Assigned Role</span>
              <span className="px-2 py-0.5 rounded bg-surface-container-high text-on-surface-variant font-bold">
                {user.role || 'PUBLIC'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-outline uppercase text-[10px] font-semibold">Clearance Tier</span>
              <span className="text-error font-bold">
                {user.clearanceTier || 'TIER_1'} (Tier 4 Required)
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="w-full mt-8 flex flex-col sm:flex-row items-center gap-3">
            <Link
              href="/"
              className="w-full py-2.5 px-4 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-label-md font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]">arrow_back</span>
              <span>Return to Public Portal</span>
            </Link>

            <button
              type="button"
              onClick={() => signOut({ callbackUrl: '/login' })}
              className="w-full py-2.5 px-4 rounded-xl bg-error text-on-error font-label-md font-semibold text-xs flex items-center justify-center gap-1.5 shadow-sm hover:bg-error/90 transition-all"
            >
              <span className="material-symbols-outlined text-[16px]">logout</span>
              <span>Sign Out &amp; Switch Account</span>
            </button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full bg-[#081d30] text-primary-fixed/60 py-3 text-center text-xs border-t border-primary-fixed/15">
        National Centre for Polar and Ocean Research • Ministry of Earth Sciences • Government of India
      </footer>
    </div>
  );
}
