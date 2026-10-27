'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

interface HeroSearchProps {
  totalCount?: number;
}

export function HeroSearch({ totalCount }: HeroSearchProps) {
  const router = useRouter();
  const [scope, setScope] = useState('ALL');
  const [query, setQuery] = useState('');

  const scopes = [
    { id: 'ALL', label: 'All Repositories' },
    { id: 'ICE_CORES', label: 'Ice Core Vault' },
    { id: 'OCEANOGRAPHY', label: 'Ocean Moorings' },
    { id: 'METEOROLOGY', label: 'Meteorology' },
    { id: 'GLACIOLOGY', label: 'Glaciology' },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (scope !== 'ALL') params.set('category', scope);
    router.push(`/repository?${params.toString()}`);
  };

  const handleSuggestionClick = (suggested: string) => {
    setQuery(suggested);
    router.push(`/repository?q=${encodeURIComponent(suggested)}`);
  };

  const placeholderText =
    totalCount !== undefined
      ? `Search ${totalCount} polar ${totalCount === 1 ? 'dataset' : 'datasets'}, borehole logs, expedition dispatches, or DOIs...`
      : 'Search polar datasets, borehole logs, expedition dispatches, or DOIs...';

  return (
    <div className="w-full max-w-3xl rounded-xl bg-surface-container-lowest/95 backdrop-blur-xl p-3 md:p-4 shadow-2xl text-on-surface">
      {/* Quick Filter Tabs */}
      <div className="flex items-center gap-2 mb-3 overflow-x-auto pb-1 text-label-sm">
        <span className="text-secondary font-semibold uppercase tracking-wider px-2 text-[11px]">
          Scope:
        </span>
        {scopes.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setScope(s.id)}
            className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
              scope === s.id
                ? 'bg-primary text-on-primary shadow-sm'
                : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Input Bar with Search Button */}
      <form onSubmit={handleSearch} className="flex flex-col sm:flex-row items-stretch gap-2">
        <div className="relative flex-1 flex items-center bg-surface-container-low rounded-lg px-3 py-2.5">
          <span className="material-symbols-outlined text-outline text-[22px] mr-2">
            dataset
          </span>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholderText}
            className="w-full bg-transparent border-0 font-body-md text-body-md text-on-surface placeholder:text-outline focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="px-6 py-3 rounded-lg bg-[#F5A524] hover:bg-[#e09315] text-[#081d30] font-label-lg text-label-lg font-bold flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.98]"
        >
          <span className="material-symbols-outlined text-[20px]">search</span>
          <span>Search Archive</span>
        </button>
      </form>

      {/* Prompt Suggestions */}
      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-outline-variant/30 text-label-sm text-secondary overflow-x-auto text-[12px]">
        <span className="font-semibold text-on-surface-variant whitespace-nowrap">
          Suggested Queries:
        </span>
        <button
          type="button"
          onClick={() => handleSuggestionClick('43-ISEA Larsemann Hills')}
          className="hover:text-primary hover:underline whitespace-nowrap"
        >
          43-ISEA Larsemann Hills
        </button>
        <span>•</span>
        <button
          type="button"
          onClick={() => handleSuggestionClick('δ18O Isotopic Log')}
          className="hover:text-primary hover:underline whitespace-nowrap"
        >
          δ18O Isotopic Log
        </button>
        <span>•</span>
        <button
          type="button"
          onClick={() => handleSuggestionClick('Prydz Bay Mooring')}
          className="hover:text-primary hover:underline whitespace-nowrap"
        >
          Prydz Bay Mooring
        </button>
        <span>•</span>
        <button
          type="button"
          onClick={() => handleSuggestionClick('Himadri Aerosols')}
          className="hover:text-primary hover:underline whitespace-nowrap"
        >
          Himadri Aerosols
        </button>
      </div>
    </div>
  );
}
