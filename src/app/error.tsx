'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('AntherXH Application Error:', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#071626] text-white flex flex-col items-center justify-between antialiased selection:bg-cyan-500 selection:text-black">
      {/* Top Header */}
      <header className="w-full border-b border-cyan-900/40 bg-[#05111c] py-4 px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-cyan-600 flex items-center justify-center text-white">
              <span className="material-symbols-outlined text-[20px]">explore</span>
            </div>
            <span className="font-serif font-bold text-lg tracking-tight text-white">
              AntherXH
            </span>
          </Link>
          <span className="font-mono text-xs text-cyan-400 bg-cyan-950/60 border border-cyan-800/60 px-2.5 py-1 rounded">
            Cryo-Fault Handler
          </span>
        </div>
      </header>

      {/* Main Error Centerpiece */}
      <main className="flex-1 w-full flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-[#0a1f33] border border-cyan-800/40 rounded-2xl p-6 sm:p-8 shadow-2xl text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto">
            <span className="material-symbols-outlined text-3xl">warning</span>
          </div>

          <div className="space-y-2">
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Subsystem Disruption
            </h1>
            <p className="text-cyan-200/80 text-xs sm:text-sm leading-relaxed">
              An unexpected condition interrupted polar data retrieval. Telemetry and borehole telemetry links have entered fail-safe state.
            </p>
          </div>

          {error?.digest && (
            <div className="p-2.5 rounded-lg bg-[#05111c] border border-cyan-950 font-mono text-[11px] text-cyan-400/80 break-all">
              Error Digest: {error.digest}
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => reset()}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-mono font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md"
            >
              <span className="material-symbols-outlined text-[18px]">refresh</span>
              <span>Re-attempt Operation</span>
            </button>

            <Link
              href="/"
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono font-bold text-xs flex items-center justify-center gap-2 border border-slate-700 transition-all"
            >
              <span className="material-symbols-outlined text-[18px]">home</span>
              <span>Return to Portal</span>
            </Link>
          </div>
        </div>
      </main>

      {/* Footer Disclaimer */}
      <footer className="w-full bg-[#040e17] border-t border-cyan-900/30 py-3.5 px-4 text-center">
        <p className="max-w-4xl mx-auto font-mono text-[11px] text-cyan-200/70 leading-relaxed font-medium">
          Prototype built for Smart India Hackathon 2026 (PS 26063). Not an official NCPOR or Ministry of Earth Sciences website. All data is sample or simulated content.
        </p>
      </footer>
    </div>
  );
}
