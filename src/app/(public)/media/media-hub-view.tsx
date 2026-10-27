'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { PortalHeader } from '@/components/layout/portal-header';
import { PortalFooter } from '@/components/layout/portal-footer';

export interface DispatchItem {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  coverImageUrl: string;
  authorName: string;
  authorTitle: string;
  authorOrcid?: string | null;
  publishedAt: string | Date;
  readingTimeMin: number;
  isFeatured: boolean;
  viewsCount: number;
  tags: string[];
}

export function MediaHubView({ dispatches }: { dispatches: DispatchItem[] }) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const categories = [
    { id: 'all', label: 'All Dispatches' },
    { id: 'GLACIOLOGY', label: 'Glaciology & Ice Cores' },
    { id: 'EXPEDITIONS', label: 'Field Expeditions' },
    { id: 'STATION_LIFE', label: 'Station Operations' },
    { id: 'MARINE_BIOLOGY', label: 'Marine & Oceanographic' },
    { id: 'CLIMATE', label: 'Climate Paleoscience' },
  ];

  // Filtered dispatches
  const filteredDispatches = useMemo(() => {
    return dispatches.filter((d) => {
      const matchesCat =
        selectedCategory === 'all' ||
        d.category.toUpperCase().includes(selectedCategory.toUpperCase()) ||
        d.tags.some((t) => t.toLowerCase().includes(selectedCategory.toLowerCase()));
      const matchesSearch =
        !searchQuery ||
        d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.authorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCat && matchesSearch;
    });
  }, [dispatches, selectedCategory, searchQuery]);

  // Featured Hero Item (first featured dispatch or first in array)
  const featuredItem = dispatches.find((d) => d.isFeatured) || dispatches[0];

  return (
    <div className="min-h-screen bg-background font-body-md text-on-surface flex flex-col">
      <PortalHeader />

      <main className="w-full pt-28 bg-background flex-1">
        <div className="flex flex-col w-full">
          {/* Sub-Header Breadcrumb & Telemetry Anchor */}
          <section className="w-full bg-surface-container-low px-margin-mobile md:px-margin-tablet lg:px-margin py-3 border-b border-surface-container-high/60">
            <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-on-surface-variant font-label-md text-label-md">
              <nav className="flex items-center gap-2 text-on-surface-variant">
                <Link className="hover:text-primary transition-colors" href="/">
                  Home
                </Link>
                <span className="text-outline-variant">/</span>
                <span className="text-primary font-semibold">Media Hub</span>
                <span className="text-outline-variant">/</span>
                <span className="text-on-surface font-medium">Field Dispatches & Editorial Features</span>
              </nav>
              <div className="flex items-center gap-4 text-on-surface-variant font-data-tabular text-body-sm">
                <span className="inline-flex items-center gap-1.5 text-tertiary font-semibold">
                  <span className="w-2 h-2 rounded-full bg-tertiary-container animate-pulse" />
                  Archive Online: {dispatches.length} Dispatches Synchronized
                </span>
                <span className="hidden sm:inline text-outline-variant">|</span>
                <span className="hidden sm:inline">NCPOR Comms Node 04</span>
              </div>
            </div>
          </section>

          {/* Editorial Masthead Section */}
          <section className="w-full px-margin-mobile md:px-margin-tablet lg:px-margin pt-10 pb-8 bg-surface">
            <div className="max-w-7xl mx-auto">
              {/* Category Badge Pill */}
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container text-on-primary-container font-label-sm text-label-sm uppercase tracking-widest mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                Polar Journalism & Science Communication
              </div>

              {/* Main Editorial Headline & Excerpt */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
                <div className="lg:col-span-8">
                  <h1 className="font-display-xl text-3xl sm:text-4xl md:text-5xl font-serif text-on-surface tracking-tight leading-tight mb-4">
                    Dispatches from the Cryosphere
                  </h1>
                  <p className="font-body-lg text-base sm:text-lg text-on-surface-variant max-w-3xl leading-relaxed">
                    In-depth reporting, longform expedition chronicles, photojournalism, and peer-reviewed multimedia essays from India’s polar research frontiers across Antarctica, the Arctic, the Southern Ocean, and the High Himalayas.
                  </p>
                </div>
                <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 justify-end lg:items-end">
                  <div className="flex items-center gap-2 bg-surface-container px-3 py-1.5 rounded text-on-surface-variant font-label-md text-label-md">
                    <span className="material-symbols-outlined text-primary text-[18px]">rss_feed</span>
                    <span>Syndicated Field RSS: <strong>/cryo-dispatches.xml</strong></span>
                  </div>
                  <div className="flex items-center gap-2 text-secondary font-label-sm text-label-sm uppercase tracking-wider">
                    <span className="material-symbols-outlined text-[16px] text-tertiary">science</span>
                    Curated Field Dispatch Metadata (Demo)
                  </div>
                </div>
              </div>

              {/* Filter Controls & Search Strip */}
              <div className="mt-10 bg-surface-container-low rounded-xl p-3 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 border border-outline-variant/30">
                {/* Category Pills */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
                  {categories.map((c) => {
                    const isActive = selectedCategory === c.id;
                    const count =
                      c.id === 'all'
                        ? dispatches.length
                        : dispatches.filter(
                            (d) =>
                              d.category.toUpperCase().includes(c.id.toUpperCase()) ||
                              d.tags.some((t) => t.toLowerCase().includes(c.id.toLowerCase()))
                          ).length;

                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setSelectedCategory(c.id)}
                        className={`px-3 py-1.5 rounded-lg font-label-md text-label-md whitespace-nowrap transition-colors shadow-xs ${
                          isActive
                            ? 'bg-on-secondary-fixed text-on-tertiary font-bold'
                            : 'bg-surface hover:bg-surface-container-high text-on-surface-variant'
                        }`}
                      >
                        {c.label} <span className="ml-1 opacity-75 font-data-tabular text-[11px]">({count})</span>
                      </button>
                    );
                  })}
                </div>

                {/* Search & Layout Toggle */}
                <div className="flex items-center gap-3">
                  <div className="relative flex-1 sm:w-64">
                    <span className="material-symbols-outlined absolute left-3 top-2.5 text-outline-variant text-[18px]">
                      search
                    </span>
                    <input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-surface text-on-surface placeholder:text-outline-variant rounded-lg pl-9 pr-3 py-1.5 text-body-sm font-body-sm focus:outline-none focus:ring-2 focus:ring-primary-container border border-outline-variant/30"
                      placeholder="Filter by scientist, glacier, base..."
                      type="text"
                    />
                  </div>
                  <div className="hidden sm:flex items-center bg-surface rounded-lg p-1 border border-outline-variant/30">
                    <button
                      type="button"
                      onClick={() => setViewMode('grid')}
                      aria-label="Grid layout"
                      className={`w-7 h-7 flex items-center justify-center rounded ${
                        viewMode === 'grid'
                          ? 'bg-surface-container text-primary'
                          : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[18px]">grid_view</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('list')}
                      aria-label="List layout"
                      className={`w-7 h-7 flex items-center justify-center rounded ${
                        viewMode === 'list'
                          ? 'bg-surface-container text-primary'
                          : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[18px]">view_agenda</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* FEATURED DISPATCH HERO (Only shown if available and no filter applied) */}
          {featuredItem && selectedCategory === 'all' && !searchQuery && (
            <section className="w-full px-margin-mobile md:px-margin-tablet lg:px-margin py-6 bg-surface">
              <div className="max-w-7xl mx-auto">
                <article className="bg-surface-container-lowest rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transition-shadow duration-300 border border-outline-variant/20">
                  <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                    {/* Visual Column */}
                    <div className="lg:col-span-7 relative min-h-[340px] lg:min-h-[460px] overflow-hidden group bg-inverse-surface">
                      <div className="absolute inset-0 bg-cover bg-center group-hover:scale-105 transition-transform duration-700 ease-out"
                        style={{
                          backgroundImage: `url(${featuredItem.coverImageUrl || 'https://images.unsplash.com/photo-1517411032315-54ef2cb783bb?q=80&w=1200&auto=format&fit=crop'})`,
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-on-secondary-fixed/90 via-on-secondary-fixed/30 to-transparent" />

                      {/* Inset Badges */}
                      <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-1 rounded bg-on-secondary-fixed text-on-tertiary font-label-sm text-label-sm uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
                          <span className="w-1.5 h-1.5 rounded-full bg-tertiary-container animate-pulse" />
                          Featured Editorial • NCPOR
                        </span>
                        <span className="px-2.5 py-1 rounded bg-surface-container-lowest/90 backdrop-blur-md text-on-surface font-data-tabular text-body-sm font-semibold">
                          {featuredItem.category}
                        </span>
                      </div>

                      {/* Monospace Calibration Watermark */}
                      <div className="absolute bottom-3 left-4 hidden sm:flex items-center gap-3 text-inverse-on-surface font-data-tabular text-[11px] bg-on-secondary-fixed/80 backdrop-blur-sm px-2.5 py-1 rounded">
                        <span>PEER-REVIEWED POLAR METADATA</span>
                        <span>•</span>
                        <span>ANTARCTIC TREATY ART. III COMPLIANT</span>
                      </div>
                    </div>

                    {/* Copy Column */}
                    <div className="lg:col-span-5 p-6 lg:p-10 flex flex-col justify-between bg-surface-container-lowest">
                      <div>
                        <div className="flex items-center gap-2 mb-3 text-secondary font-label-sm text-label-sm uppercase tracking-wider">
                          <span className="text-tertiary font-semibold">Field Longform</span>
                          <span>•</span>
                          <span>{featuredItem.readingTimeMin} Min Read</span>
                          <span>•</span>
                          <span>{featuredItem.category}</span>
                        </div>

                        <Link href={`/media/${featuredItem.slug}`} className="group">
                          <h2 className="font-headline-lg text-2xl lg:text-3xl font-serif text-on-surface tracking-tight leading-tight mb-4 group-hover:text-primary transition-colors cursor-pointer">
                            {featuredItem.title}
                          </h2>
                        </Link>

                        <p className="font-body-md text-sm text-on-surface-variant leading-relaxed mb-6">
                          {featuredItem.excerpt}
                        </p>

                        <div className="bg-surface-container-low rounded-xl p-3 mb-6 border border-outline-variant/30">
                          <div className="flex items-center justify-between font-data-tabular text-xs text-on-surface-variant">
                            <span className="text-secondary">Lead Researcher / Author:</span>
                            <span className="font-semibold text-primary">{featuredItem.authorName}</span>
                          </div>
                          {featuredItem.authorOrcid && (
                            <div className="flex items-center justify-between font-data-tabular text-xs text-on-surface-variant mt-1">
                              <span className="text-secondary">ORCID Verification:</span>
                              <span className="text-tertiary font-mono">{featuredItem.authorOrcid}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="pt-4 border-t border-surface-container-high/60 flex items-center justify-between">
                        <span className="font-data-tabular text-xs text-secondary">
                          {new Date(featuredItem.publishedAt).toLocaleDateString(undefined, {
                            month: 'long',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                        <Link
                          href={`/media/${featuredItem.slug}`}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-on-primary-fixed-variant transition-colors text-xs font-bold shadow-sm"
                        >
                          <span>Read Full Dispatch</span>
                          <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              </div>
            </section>
          )}

          {/* GRID OF DISPATCHES */}
          <section className="w-full px-margin-mobile md:px-margin-tablet lg:px-margin py-8 bg-surface">
            <div className="max-w-7xl mx-auto">
              <div className="flex items-center justify-between mb-6 pb-2 border-b border-surface-container-high">
                <h3 className="font-headline-md text-xl font-serif text-on-surface">
                  Field Dispatches Archive ({filteredDispatches.length})
                </h3>
                <span className="text-xs text-secondary font-data-tabular">
                  Showing {filteredDispatches.length} published records
                </span>
              </div>

              {filteredDispatches.length === 0 ? (
                <div className="p-12 text-center bg-surface-container-lowest rounded-2xl border border-outline-variant/30">
                  <span className="material-symbols-outlined text-4xl text-outline mb-2">menu_book</span>
                  <h4 className="text-base font-bold text-on-surface">No dispatches match your query</h4>
                  <p className="text-xs text-secondary mt-1">Try selecting another category or clearing your search filter.</p>
                </div>
              ) : viewMode === 'grid' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredDispatches.map((item) => (
                    <article
                      key={item.id}
                      className="bg-surface-container-lowest rounded-2xl overflow-hidden border border-outline-variant/20 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col justify-between group"
                    >
                      <div>
                        {/* Card Image */}
                        <div className="relative h-48 overflow-hidden bg-surface-container-high">
                          <div
                            className="w-full h-full bg-cover bg-center group-hover:scale-105 transition-transform duration-500 ease-out"
                            style={{
                              backgroundImage: `url(${item.coverImageUrl || 'https://images.unsplash.com/photo-1517411032315-54ef2cb783bb?q=80&w=600&auto=format&fit=crop'})`,
                            }}
                          />
                          <div className="absolute top-3 left-3 flex items-center gap-1.5">
                            <span className="px-2 py-0.5 rounded bg-on-secondary-fixed/90 backdrop-blur-xs text-on-tertiary text-[10px] font-bold uppercase tracking-wider">
                              {item.category}
                            </span>
                          </div>
                          <div className="absolute bottom-2 right-3 px-2 py-0.5 rounded bg-surface-container-lowest/80 backdrop-blur-xs text-[10px] font-data-tabular text-on-surface font-semibold">
                            {item.readingTimeMin} min read
                          </div>
                        </div>

                        {/* Card Content */}
                        <div className="p-5">
                          <div className="flex items-center gap-2 text-[11px] text-secondary font-data-tabular mb-2">
                            <span>
                              {new Date(item.publishedAt).toLocaleDateString(undefined, {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })}
                            </span>
                            <span>•</span>
                            <span className="text-tertiary font-semibold">{item.authorName}</span>
                          </div>

                          <Link href={`/media/${item.slug}`}>
                            <h4 className="font-headline-sm text-lg font-serif text-on-surface group-hover:text-primary transition-colors line-clamp-2 leading-snug mb-2">
                              {item.title}
                            </h4>
                          </Link>

                          <p className="text-xs text-on-surface-variant line-clamp-3 leading-relaxed mb-4">
                            {item.excerpt}
                          </p>

                          {/* Tags */}
                          <div className="flex flex-wrap gap-1.5">
                            {item.tags.slice(0, 3).map((tag, tIdx) => (
                              <span
                                key={tIdx}
                                className="px-2 py-0.5 rounded text-[10px] bg-surface-container text-on-surface-variant font-medium"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Card Footer */}
                      <div className="px-5 py-3 border-t border-outline-variant/10 bg-surface-container-low/40 flex items-center justify-between">
                        <span className="text-[11px] text-secondary font-data-tabular">
                          {item.viewsCount} readers
                        </span>
                        <Link
                          href={`/media/${item.slug}`}
                          className="text-xs font-bold text-primary group-hover:underline inline-flex items-center gap-1"
                        >
                          <span>Read article</span>
                          <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="divide-y divide-outline-variant/20 bg-surface-container-lowest rounded-2xl border border-outline-variant/20 overflow-hidden">
                  {filteredDispatches.map((item) => (
                    <article key={item.id} className="p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:bg-surface-container-low/40 transition-colors">
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2 text-xs text-secondary font-data-tabular">
                          <span className="px-2 py-0.5 rounded bg-surface-container font-semibold uppercase text-[10px]">
                            {item.category}
                          </span>
                          <span>•</span>
                          <span>{item.readingTimeMin} min read</span>
                          <span>•</span>
                          <span>{new Date(item.publishedAt).toLocaleDateString()}</span>
                        </div>
                        <Link href={`/media/${item.slug}`}>
                          <h4 className="font-headline-sm text-base font-serif font-bold text-on-surface hover:text-primary transition-colors">
                            {item.title}
                          </h4>
                        </Link>
                        <p className="text-xs text-on-surface-variant line-clamp-2 max-w-3xl">
                          {item.excerpt}
                        </p>
                      </div>
                      <Link
                        href={`/media/${item.slug}`}
                        className="px-3.5 py-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-xs font-bold text-primary whitespace-nowrap transition-colors"
                      >
                        Read Article →
                      </Link>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Institutional Dissemination Call to Action Banner */}
          <section className="w-full bg-surface-container-low py-12 px-margin-mobile md:px-margin-tablet lg:px-margin border-t border-outline-variant/20">
            <div className="max-w-4xl mx-auto text-center space-y-4">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-fixed text-on-primary-fixed text-xs font-bold uppercase tracking-wider">
                <span className="material-symbols-outlined text-[16px]">campaign</span>
                <span>Open Science Syndication</span>
              </span>
              <h3 className="font-headline-md text-2xl font-serif font-bold text-on-surface">
                Interested in Syndicating NCPOR Cryospheric Dispatches?
              </h3>
              <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed max-w-2xl mx-auto">
                All editorial dispatches, photographic collections, and longform essays published under AntherXH are licensed under Creative Commons Attribution 4.0 International (CC BY 4.0), adhering to Antarctic Treaty Article III open data mandates.
              </p>
              <div className="flex items-center justify-center gap-3 pt-2">
                <Link
                  href="/repository"
                  className="px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-on-primary-fixed-variant transition-colors shadow-sm"
                >
                  Explore Scientific Datasets
                </Link>
                <Link
                  href="/admin/content"
                  className="px-4 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface text-xs font-bold transition-colors border border-outline-variant/30"
                >
                  Curator Content Engine
                </Link>
              </div>
            </div>
          </section>
        </div>
      </main>

      <PortalFooter />
    </div>
  );
}
