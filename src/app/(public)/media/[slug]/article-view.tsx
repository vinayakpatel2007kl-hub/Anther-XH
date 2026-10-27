'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { PortalHeader } from '@/components/layout/portal-header';
import { PortalFooter } from '@/components/layout/portal-footer';
import { sanitizeMarkdown } from '@/lib/sanitize';

interface ArticleViewProps {
  dispatch: {
    id: string;
    title: string;
    slug: string;
    excerpt: string;
    contentMarkdown: string;
    category: string;
    coverImageUrl: string;
    authorName: string;
    authorTitle: string;
    authorOrcid?: string | null;
    publishedAt: string;
    readingTimeMin: number;
    viewsCount: number;
    tags: string[];
    expedition?: {
      id: string;
      code: string;
      title: string;
      season: string;
      region: string;
      vesselName: string;
      leadScientist: string;
    } | null;
  };
}

export function ArticleDetailView({ dispatch }: ArticleViewProps) {
  const [copiedCite, setCopiedCite] = useState(false);
  const [showCitationModal, setShowCitationModal] = useState(false);

  const formattedDate = new Date(dispatch.publishedAt).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const citationText = `${dispatch.authorName} (${new Date(dispatch.publishedAt).getFullYear()}). "${dispatch.title}." AntherXH Polar Media Hub, National Centre for Polar and Ocean Research (NCPOR), Ministry of Earth Sciences. https://antherxh.ncpor.res.in/media/${dispatch.slug}`;

  const handleCopyCitation = () => {
    navigator.clipboard.writeText(citationText);
    setCopiedCite(true);
    setTimeout(() => setCopiedCite(false), 2500);
  };

  // Simple Markdown Parser to render structured prose
  const renderMarkdown = (markdown: string) => {
    const blocks = sanitizeMarkdown(markdown).split(/\n\n+/);

    return blocks.map((block, idx) => {
      const trimmed = block.trim();

      // Heading 1 (# )
      if (trimmed.startsWith('# ')) {
        return (
          <h2
            key={idx}
            className="font-headline-lg text-2xl sm:text-3xl font-serif font-bold text-on-surface mt-8 mb-4 tracking-tight"
          >
            {trimmed.replace(/^#\s+/, '')}
          </h2>
        );
      }

      // Heading 2 (## )
      if (trimmed.startsWith('## ')) {
        return (
          <div key={idx} className="space-y-2 mt-8 mb-4">
            <div className="flex items-center gap-2 font-label-sm text-[11px] uppercase tracking-widest text-primary font-semibold">
              <span className="w-2 h-2 rounded-full bg-primary" />
              <span>Section Overview</span>
            </div>
            <h3 className="font-headline-md text-xl sm:text-2xl font-serif font-bold text-on-surface">
              {trimmed.replace(/^##\s+/, '')}
            </h3>
          </div>
        );
      }

      // Heading 3 (### )
      if (trimmed.startsWith('### ')) {
        return (
          <h4
            key={idx}
            className="font-headline-sm text-lg font-serif font-semibold text-primary mt-6 mb-2"
          >
            {trimmed.replace(/^###\s+/, '')}
          </h4>
        );
      }

      // Blockquote (> )
      if (trimmed.startsWith('>')) {
        const quoteText = trimmed.replace(/^>\s*/gm, '');
        return (
          <div
            key={idx}
            className="my-6 pl-6 border-l-4 border-tertiary-container bg-surface-container-low p-5 rounded-r-xl"
          >
            <blockquote className="font-headline-md text-lg sm:text-xl font-serif text-on-surface italic leading-snug">
              “{quoteText}”
            </blockquote>
            <figcaption className="mt-2 font-label-md text-xs text-secondary uppercase tracking-wider">
              — {dispatch.authorName}, Field Research Logbook
            </figcaption>
          </div>
        );
      }

      // Unordered List (- or * )
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        const items = trimmed.split('\n').filter((l) => l.trim().startsWith('- ') || l.trim().startsWith('* '));
        return (
          <ul key={idx} className="my-4 space-y-2 list-disc list-inside text-sm text-on-surface-variant leading-relaxed">
            {items.map((item, itemIdx) => (
              <li key={itemIdx} className="leading-relaxed">
                {item.replace(/^[-*]\s+/, '')}
              </li>
            ))}
          </ul>
        );
      }

      // Standard Paragraph
      return (
        <p
          key={idx}
          className="font-body-lg text-base sm:text-lg leading-relaxed text-on-surface-variant my-4"
        >
          {trimmed}
        </p>
      );
    });
  };

  return (
    <div className="min-h-screen bg-background font-body-md text-on-surface flex flex-col">
      <PortalHeader />

      <main className="w-full pt-28 bg-background flex-1">
        {/* ========================================================================= */}
        {/* 1. ARTICLE HEADER & HERO CONTAINER                                        */}
        {/* ========================================================================= */}
        <section className="w-full bg-surface-container-lowest pt-6 pb-8 border-b border-surface-container-high/60">
          <div className="max-w-7xl mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin">
            {/* Breadcrumb Navigation */}
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 font-label-md text-xs text-on-surface-variant mb-4"
            >
              <Link className="hover:text-primary transition-colors" href="/">
                Home
              </Link>
              <span className="material-symbols-outlined text-[14px] text-outline-variant">
                chevron_right
              </span>
              <Link className="hover:text-primary transition-colors" href="/media">
                Media Hub
              </Link>
              <span className="material-symbols-outlined text-[14px] text-outline-variant">
                chevron_right
              </span>
              <span className="text-secondary font-medium">Field Dispatches</span>
              <span className="material-symbols-outlined text-[14px] text-outline-variant">
                chevron_right
              </span>
              <span className="text-on-surface font-semibold truncate max-w-xs sm:max-w-md">
                {dispatch.title}
              </span>
            </nav>

            {/* Meta Pill & Rhythm */}
            <div className="flex flex-wrap items-center gap-y-2 gap-x-4 mb-3 font-label-sm text-xs tracking-wider uppercase">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-inverse-surface text-inverse-on-surface font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-tertiary-container animate-pulse" />
                <span>Field Longform</span>
                <span className="text-outline-variant">/</span>
                <span className="text-tertiary-fixed">{dispatch.category}</span>
              </div>
              <div className="text-secondary font-data-tabular">
                {dispatch.readingTimeMin} Min Read <span className="mx-1 text-outline-variant">·</span>{' '}
                Published {formattedDate} <span className="mx-1 text-outline-variant">·</span> NCPOR Comms Node
              </div>
            </div>

            {/* Main Headline & Standfirst */}
            <div className="max-w-5xl mb-6">
              <h1 className="font-display-xl text-3xl sm:text-4xl md:text-5xl font-serif text-on-surface font-medium tracking-tight mb-4 leading-tight">
                {dispatch.title}
              </h1>
              <p className="font-headline-sm text-lg sm:text-xl font-serif text-on-surface-variant font-normal leading-relaxed">
                {dispatch.excerpt}
              </p>
            </div>

            {/* Author & Action Bar */}
            <div className="bg-surface-container-low rounded-xl p-4 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border border-outline-variant/30">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                {/* Lead Author */}
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-on-primary font-serif font-bold text-sm shadow-xs">
                    {dispatch.authorName.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-1.5">
                      <span className="font-label-lg text-sm text-on-surface font-semibold">
                        {dispatch.authorName}
                      </span>
                      {dispatch.authorOrcid && (
                        <span className="px-1.5 py-0.2 rounded bg-[#a6ce39]/20 text-[#27531b] font-label-sm text-[9px] font-bold tracking-tight">
                          ORCID
                        </span>
                      )}
                    </div>
                    <span className="font-body-sm text-xs text-secondary">
                      {dispatch.authorTitle || 'Chief Scientific Curator, NCPOR'}
                    </span>
                  </div>
                </div>

                {/* Expedition Tag if present */}
                {dispatch.expedition && (
                  <>
                    <div className="hidden sm:block w-px h-8 bg-surface-container-high" />
                    <div className="flex flex-col font-data-tabular text-xs">
                      <div className="flex items-center gap-1 text-primary font-medium">
                        <span className="material-symbols-outlined text-[16px]">pin_drop</span>
                        <span>{dispatch.expedition.title}</span>
                      </div>
                      <span className="text-secondary text-[11px]">
                        Season: {dispatch.expedition.season} · Vessel: {dispatch.expedition.vesselName}
                      </span>
                    </div>
                  </>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2 self-stretch sm:self-auto justify-end">
                <button
                  type="button"
                  onClick={() => setShowCitationModal(true)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary-fixed text-on-primary-fixed font-label-md text-xs hover:bg-primary-fixed-dim transition-colors font-semibold"
                >
                  <span className="material-symbols-outlined text-[16px]">format_quote</span>
                  <span>Cite Dispatch</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyCitation}
                  className="w-9 h-9 flex items-center justify-center rounded-lg bg-surface-container-lowest hover:bg-surface text-on-surface-variant hover:text-on-surface transition-colors shadow-xs border border-outline-variant/30"
                  title="Copy Citation"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {copiedCite ? 'check' : 'content_copy'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 2. HERO PHOTOGRAPH                                                        */}
        {/* ========================================================================= */}
        <section className="w-full bg-surface-container-lowest pb-10">
          <div className="max-w-7xl mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin">
            <div className="relative rounded-2xl overflow-hidden bg-inverse-surface shadow-xl border border-outline-variant/20">
              <div
                className="w-full h-[320px] sm:h-[440px] lg:h-[540px] bg-cover bg-center"
                style={{
                  backgroundImage: `url(${dispatch.coverImageUrl || 'https://images.unsplash.com/photo-1517411032315-54ef2cb783bb?q=80&w=1200&auto=format&fit=crop'})`,
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-inverse-surface/90 via-inverse-surface/25 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 text-inverse-on-surface">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-tertiary-container text-on-tertiary-container">
                    Field Photographic Archive
                  </span>
                  <span className="text-[12px] text-outline-variant font-data-tabular">
                    East Antarctica / Arctic Cryosphere Node
                  </span>
                </div>
                <p className="font-body-sm text-xs sm:text-sm text-inverse-on-surface/90 max-w-4xl leading-relaxed">
                  Polar glaciological exploration and telemetry acquisition under the Indian Antarctic Programme. All samples and metadata are curated under National Centre for Polar and Ocean Research (NCPOR), Ministry of Earth Sciences.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 3. NARRATIVE BODY & STICKY INSTRUMENTATION SIDEBAR                        */}
        {/* ========================================================================= */}
        <section className="w-full bg-background py-10">
          <div className="max-w-7xl mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column (8 cols): Article Markdown Content */}
              <article className="lg:col-span-8 flex flex-col text-on-surface">
                <div className="prose prose-slate max-w-none">
                  {renderMarkdown(dispatch.contentMarkdown)}
                </div>

                {/* Article Footer & Citation Widget */}
                <div className="mt-12 p-6 rounded-2xl bg-surface-container-low border border-outline-variant/30 space-y-4">
                  <div className="flex items-center gap-2 text-primary font-serif font-bold text-base">
                    <span className="material-symbols-outlined text-[20px]">policy</span>
                    <span>Antarctic Treaty Open-Data Principles (Demo)</span>
                  </div>
                  <p className="text-xs text-on-surface-variant leading-relaxed">
                    This simulated scientific dispatch is presented in the open-exchange spirit of Article III of the Antarctic Treaty, designed to demonstrate transparent dissemination of polar research observations.
                  </p>
                  <div className="pt-2 flex flex-wrap gap-2">
                    {dispatch.tags.map((tag, tIdx) => (
                      <span
                        key={tIdx}
                        className="px-2.5 py-1 rounded-md text-xs bg-surface-container font-medium text-on-surface"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              </article>

              {/* Right Column (4 cols): Sticky Sidebar */}
              <aside className="lg:col-span-4 sticky top-24 space-y-4">
                {/* Card 1: Article Metadata */}
                <div className="p-5 rounded-2xl bg-surface-container-lowest border border-outline-variant/20 shadow-xs space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-outline">
                    Dispatch Metadata
                  </h4>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between py-1 border-b border-surface-container-high font-data-tabular">
                      <span className="text-secondary">Category:</span>
                      <span className="font-semibold text-on-surface">{dispatch.category}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-surface-container-high font-data-tabular">
                      <span className="text-secondary">Reading Duration:</span>
                      <span className="font-semibold text-on-surface">{dispatch.readingTimeMin} minutes</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-surface-container-high font-data-tabular">
                      <span className="text-secondary">Published Date:</span>
                      <span className="font-semibold text-on-surface">{formattedDate}</span>
                    </div>
                    <div className="flex justify-between py-1 font-data-tabular">
                      <span className="text-secondary">Syndication License:</span>
                      <span className="font-semibold text-tertiary">CC BY 4.0 Open</span>
                    </div>
                  </div>
                </div>

                {/* Card 2: Lead Author Profile */}
                <div className="p-5 rounded-2xl bg-surface-container-lowest border border-outline-variant/20 shadow-xs space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-outline">
                    Principal Investigator
                  </h4>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-primary text-on-primary flex items-center justify-center font-serif font-bold text-lg">
                      {dispatch.authorName.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div className="font-semibold text-sm text-on-surface">{dispatch.authorName}</div>
                      <div className="text-xs text-secondary">{dispatch.authorTitle}</div>
                    </div>
                  </div>
                  {dispatch.authorOrcid && (
                    <div className="p-2 rounded-lg bg-surface-container-low text-xs font-data-tabular flex items-center justify-between">
                      <span className="text-secondary">ORCID Record:</span>
                      <span className="text-primary font-mono">{dispatch.authorOrcid}</span>
                    </div>
                  )}
                </div>

                {/* Card 3: Scientific Data Link */}
                <div className="p-5 rounded-2xl bg-primary-fixed/20 border border-primary-fixed/40 space-y-3">
                  <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider">
                    <span className="material-symbols-outlined text-[18px]">dataset</span>
                    <span>Primary Polar Data</span>
                  </div>
                  <p className="text-xs text-on-surface-variant leading-relaxed">
                    Access the underlying observational datasets, NetCDF matrices, and borehole logs curated in the National Polar Repository.
                  </p>
                  <Link
                    href="/repository"
                    className="inline-flex items-center justify-center gap-1.5 w-full py-2 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-on-primary-fixed-variant transition-colors shadow-sm"
                  >
                    <span>Browse Polar Datasets</span>
                    <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                  </Link>
                </div>
              </aside>
            </div>
          </div>
        </section>
      </main>

      {/* Citation Modal */}
      {showCitationModal && (
        <div className="fixed inset-0 z-50 bg-inverse-surface/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-2xl max-w-lg w-full p-6 border border-outline-variant/30 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px]">format_quote</span>
                <h3 className="font-serif font-bold text-base text-on-surface">Cite this Dispatch</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCitationModal(false)}
                className="w-7 h-7 rounded hover:bg-surface-container flex items-center justify-center text-outline"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <p className="text-xs text-secondary leading-relaxed">
              Standard citation format for scientific indexing, bibliographies, and publications:
            </p>

            <div className="p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-xs font-mono text-on-surface leading-relaxed select-all">
              {citationText}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCitationModal(false)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-outline hover:text-on-surface"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleCopyCitation}
                className="px-4 py-1.5 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-on-primary-fixed-variant transition-colors"
              >
                {copiedCite ? 'Copied!' : 'Copy Citation'}
              </button>
            </div>
          </div>
        </div>
      )}

      <PortalFooter />
    </div>
  );
}
