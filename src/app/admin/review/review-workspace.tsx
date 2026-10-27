'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { formatFileSize } from '@/lib/format';

export interface ReviewItem {
  id: string;
  title: string;
  slug: string;
  archivalCode: string;
  doi: string;
  resourceType: string;
  category: string;
  region: string;
  clearanceTier: string;
  status: string;
  fileFormat: string;
  fileSizeMb: number;
  downloadUrl: string;
  technicalAbstract: string;
  publicSummary: string;
  hindiSummary?: string | null;
  tags: string[];
  createdAt: string;
  stationName?: string;
  dataDisclaimer?: string | null;
}

export function isItemFallback(item: ReviewItem | null): boolean {
  if (!item) return false;
  const disclaimer = (item.dataDisclaimer || '').toLowerCase();
  const tech = (item.technicalAbstract || '').toLowerCase();

  if (
    disclaimer.includes('fallback') ||
    disclaimer.includes('standby') ||
    disclaimer.includes('ai unavailable') ||
    disclaimer.includes('placeholder metadata')
  ) {
    return true;
  }

  if (
    tech.includes('automated parameter extraction is unavailable') ||
    tech.includes('acquired during ncpor expedition operations')
  ) {
    return true;
  }

  return false;
}

interface ReviewWorkspaceProps {
  pendingDatasets: ReviewItem[];
  initialSelectedId?: string;
}

export function ReviewWorkspace({
  pendingDatasets,
  initialSelectedId,
}: ReviewWorkspaceProps) {
  const router = useRouter();
  const [datasets, setDatasets] = useState<ReviewItem[]>(pendingDatasets);

  const initialSelected =
    datasets.find((d) => d.id === initialSelectedId) ||
    datasets[0] ||
    null;

  const [selectedId, setSelectedId] = useState<string | null>(
    initialSelected ? initialSelected.id : null
  );

  const currentItem = datasets.find((d) => d.id === selectedId) || null;

  // Form states
  const [title, setTitle] = useState(currentItem?.title || '');
  const [archivalCode, setArchivalCode] = useState(currentItem?.archivalCode || '');
  const [doi, setDoi] = useState(currentItem?.doi || '');
  const [resourceType, setResourceType] = useState(currentItem?.resourceType || 'DATASET');
  const [category, setCategory] = useState(currentItem?.category || 'ICE_CORES');
  const [region, setRegion] = useState(currentItem?.region || 'ANTARCTICA');
  const [clearanceTier, setClearanceTier] = useState(currentItem?.clearanceTier || 'TIER_1');
  const [technicalAbstract, setTechnicalAbstract] = useState(currentItem?.technicalAbstract || '');
  const [publicSummary, setPublicSummary] = useState(currentItem?.publicSummary || '');
  const [hindiSummary, setHindiSummary] = useState(currentItem?.hindiSummary || '');
  const [tagsInput, setTagsInput] = useState(currentItem?.tags.join(', ') || '');

  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [feedbackNotice, setFeedbackNotice] = useState<{
    type: 'success' | 'error';
    text: string;
    publishedSlug?: string;
  } | null>(null);

  // When switching selected dataset
  const handleSelectDataset = (item: ReviewItem) => {
    setSelectedId(item.id);
    setTitle(item.title);
    setArchivalCode(item.archivalCode);
    setDoi(item.doi);
    setResourceType(item.resourceType);
    setCategory(item.category);
    setRegion(item.region);
    setClearanceTier(item.clearanceTier);
    setTechnicalAbstract(item.technicalAbstract);
    setPublicSummary(item.publicSummary);
    setHindiSummary(item.hindiSummary || '');
    setTagsInput(item.tags.join(', '));
    setFeedbackNotice(null);
  };

  // Save Draft (keeps status as IN_REVIEW)
  const handleSaveDraft = async () => {
    if (!currentItem) return;
    setIsSaving(true);
    setFeedbackNotice(null);

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    try {
      const res = await fetch(`/api/admin/resources/${currentItem.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          technicalAbstract,
          publicSummary,
          hindiSummary,
          resourceType,
          category,
          region,
          clearanceTier,
          tags,
          status: 'IN_REVIEW',
        }),
      });

      if (!res.ok) throw new Error('Failed to save draft');

      const data = await res.json();
      setDatasets((prev) =>
        prev.map((d) => (d.id === currentItem.id ? { ...d, ...data.dataset } : d))
      );
      setFeedbackNotice({
        type: 'success',
        text: 'Curator draft modifications preserved successfully.',
      });
    } catch (err: any) {
      setFeedbackNotice({ type: 'error', text: err?.message || 'Error saving draft' });
    } finally {
      setIsSaving(false);
    }
  };

  // Publish & Commit to Treaty Registry
  const handlePublish = async () => {
    if (!currentItem) return;
    setIsPublishing(true);
    setFeedbackNotice(null);

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    try {
      const res = await fetch(`/api/admin/resources/${currentItem.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          technicalAbstract,
          publicSummary,
          hindiSummary,
          resourceType,
          category,
          region,
          clearanceTier,
          tags,
          status: 'PUBLISHED',
        }),
      });

      if (!res.ok) throw new Error('Failed to publish resource to repository');

      const data = await res.json();

      // Remove from pending list
      setDatasets((prev) => prev.filter((d) => d.id !== currentItem.id));
      setFeedbackNotice({
        type: 'success',
        text: `Published! "${title}" is now LIVE in the knowledge repository under Antarctic Treaty Art. III principles (Demo).`,
        publishedSlug: currentItem.slug,
      });

      router.refresh();
    } catch (err: any) {
      setFeedbackNotice({ type: 'error', text: err?.message || 'Error publishing resource' });
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Alert Notice */}
      {feedbackNotice && (
        <div
          className={`p-4 rounded-xl text-xs flex items-center justify-between border ${
            feedbackNotice.type === 'success'
              ? 'bg-tertiary/15 text-tertiary border-tertiary/30'
              : 'bg-error-container text-on-error-container border-error/30'
          }`}
        >
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px]">
              {feedbackNotice.type === 'success' ? 'verified' : 'error'}
            </span>
            <span className="font-semibold">{feedbackNotice.text}</span>
          </div>

          <div className="flex items-center gap-3">
            {feedbackNotice.publishedSlug && (
              <Link
                href={`/repository/${feedbackNotice.publishedSlug}`}
                className="px-3 py-1 rounded bg-tertiary text-on-tertiary font-bold hover:opacity-90 inline-flex items-center gap-1 shadow-xs"
              >
                <span>View in Repository</span>
                <span className="material-symbols-outlined text-[14px]">open_in_new</span>
              </Link>
            )}
            <button
              type="button"
              onClick={() => setFeedbackNotice(null)}
              className="text-xs hover:opacity-80 font-bold"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Main Stepper */}
      <div className="bg-surface-container-low p-3 rounded-xl border border-outline-variant/30 text-xs font-data-tabular">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="flex items-center gap-2 text-tertiary font-semibold">
            <span className="w-5 h-5 rounded-full bg-tertiary text-on-tertiary flex items-center justify-center text-[10px]">
              ✓
            </span>
            <span>01 Batch Ingested</span>
          </div>
          <div className="flex items-center gap-2 text-primary font-bold bg-surface-container-lowest p-1.5 rounded-lg shadow-xs">
            <span className="w-5 h-5 rounded-full bg-primary text-on-primary flex items-center justify-center text-[10px]">
              2
            </span>
            <span>02 AI Metadata Review (Current)</span>
          </div>
          <div className="flex items-center gap-2 text-outline">
            <span className="w-5 h-5 rounded-full bg-surface-container-high text-outline flex items-center justify-center text-[10px]">
              3
            </span>
            <span>03 Treaty Art. III Alignment (Demo)</span>
          </div>
          <div className="flex items-center gap-2 text-outline">
            <span className="w-5 h-5 rounded-full bg-surface-container-high text-outline flex items-center justify-center text-[10px]">
              4
            </span>
            <span>04 Public Knowledge Lake</span>
          </div>
        </div>
      </div>

      {/* Workspace Columns */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        {/* ========================================================= */}
        {/* LEFT COLUMN: PENDING INGESTION QUEUE (4 cols)             */}
        {/* ========================================================= */}
        <aside className="xl:col-span-4 flex flex-col gap-4">
          <div className="flex items-center justify-between pb-1 border-b border-outline-variant/20">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">layers</span>
              <h3 className="font-headline-sm text-base font-serif font-semibold text-on-surface">
                Ingested Queue
              </h3>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant text-[11px] font-bold">
              {datasets.length} Pending
            </span>
          </div>

          {datasets.length === 0 ? (
            <div className="p-8 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 text-center flex flex-col items-center gap-3">
              <span className="material-symbols-outlined text-[32px] text-tertiary">task_alt</span>
              <div className="text-xs">
                <strong className="block text-on-surface">No pending reviews</strong>
                <span className="text-secondary">All ingested files have been published to the Knowledge Lake.</span>
              </div>
              <Link
                href="/admin/ingest"
                className="mt-2 px-3 py-1.5 rounded-lg bg-primary text-on-primary text-xs font-bold"
              >
                Upload New Batch
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {datasets.map((item) => {
                const isSelected = item.id === selectedId;
                return (
                  <div
                    key={item.id}
                    onClick={() => handleSelectDataset(item)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col gap-2 ${
                      isSelected
                        ? 'bg-surface-container-lowest border-primary shadow-md ring-2 ring-primary/10'
                        : 'bg-surface-container-lowest border-outline-variant/30 hover:bg-surface-container-low hover:border-outline-variant'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-[#0B1F33] text-on-primary border-l-2 border-tertiary-container">
                          {item.resourceType}
                        </span>
                        {isItemFallback(item) && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] uppercase font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                            AI Placeholder
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-mono text-outline">{item.archivalCode}</span>
                    </div>

                    <h4 className="font-semibold text-sm text-on-surface line-clamp-2 leading-snug">
                      {item.title}
                    </h4>

                    <div className="flex items-center justify-between pt-1 border-t border-outline-variant/20 text-[11px] text-secondary font-data-tabular">
                      <span>{item.region.replace('_', ' ')}</span>
                      <span className="text-primary font-bold">{item.fileFormat}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </aside>

        {/* ========================================================= */}
        {/* RIGHT COLUMN: CURATOR EDITORIAL FORM (8 cols)             */}
        {/* ========================================================= */}
        <div className="xl:col-span-8 flex flex-col gap-6 bg-surface-container-lowest p-6 sm:p-8 rounded-2xl border border-outline-variant/30 shadow-xs">
          {!currentItem ? (
            <div className="py-20 text-center text-secondary text-sm">
              Select an item from the queue or upload a new file to begin metadata review.
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              {/* Card Header & Action Buttons */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-outline-variant/20">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-mono text-outline uppercase">
                      Target: {currentItem.archivalCode}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-primary-fixed text-on-primary-fixed text-[10px] font-bold">
                      DOI: {currentItem.doi} (Demo ID / not a registered DOI)
                    </span>
                  </div>
                  <h2 className="font-headline-sm text-xl font-serif font-semibold text-on-surface">
                    Curatorial Metadata Clearance
                  </h2>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-center">
                  <button
                    type="button"
                    onClick={handleSaveDraft}
                    disabled={isSaving || isPublishing}
                    className="px-3.5 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-semibold text-xs flex items-center gap-1.5 transition-colors disabled:opacity-50"
                  >
                    <span className="material-symbols-outlined text-[16px]">save</span>
                    <span>{isSaving ? 'Saving...' : 'Save Draft'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handlePublish}
                    disabled={isSaving || isPublishing}
                    className="px-4 py-2 rounded-xl bg-primary hover:bg-primary/95 text-on-primary font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all disabled:opacity-50"
                  >
                    <span className="material-symbols-outlined text-[16px]">verified</span>
                    <span>{isPublishing ? 'Publishing...' : 'Publish & Commit (SHA-256)'}</span>
                  </button>
                </div>
              </div>

              {/* Clearly visible yellow notice whenever fallback placeholder metadata is active */}
              {isItemFallback(currentItem) && (
                <div
                  id="ai-fallback-warning-notice"
                  className="p-4 rounded-xl bg-amber-500/15 border-2 border-amber-500 text-amber-200 flex items-start sm:items-center gap-3.5 shadow-sm"
                >
                  <span className="material-symbols-outlined text-amber-400 text-[26px] shrink-0 mt-0.5 sm:mt-0">
                    warning
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-bold text-amber-300 text-sm tracking-wide">
                      AI unavailable - generic placeholder metadata, please edit manually
                    </span>
                    <span className="text-amber-200/90 text-xs leading-relaxed">
                      Automated AI metadata generation could not complete for this payload. Default placeholder metadata has been populated with neutral descriptions. Please review and edit the document title, technical abstract, and taxonomy parameters before publishing.
                    </span>
                  </div>
                </div>
              )}

              {/* Editable Fields Form */}
              <div className="flex flex-col gap-4 text-xs font-label-sm">
                {/* 1. Title */}
                <div>
                  <label className="block text-outline uppercase font-semibold mb-1 text-[11px]">
                    Dataset / Document Title (AI Suggested)
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    className="w-full p-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface font-headline-sm text-sm outline-none focus:border-primary font-serif font-semibold"
                  />
                </div>

                {/* 2. Three-Sentence Technical Abstract */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-outline uppercase font-semibold text-[11px]">
                      Technical Abstract (3-Sentence Scientific Horizon)
                    </label>
                    <span className="text-[10px] text-tertiary font-mono">LaTeX &amp; Isotopes Supported</span>
                  </div>
                  <textarea
                    value={technicalAbstract}
                    onChange={(e) => setTechnicalAbstract(e.target.value)}
                    rows={4}
                    required
                    className="w-full p-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface font-body-md text-xs outline-none focus:border-primary leading-relaxed"
                  />
                </div>

                {/* 3. Plain-Language Public Summary */}
                <div>
                  <label className="block text-outline uppercase font-semibold mb-1 text-[11px]">
                    Plain-Language Public Summary (Outreach &amp; Education)
                  </label>
                  <textarea
                    value={publicSummary}
                    onChange={(e) => setPublicSummary(e.target.value)}
                    rows={3}
                    required
                    className="w-full p-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface font-body-md text-xs outline-none focus:border-primary leading-relaxed"
                  />
                </div>

                {/* 4. Rajbhasha Hindi Summary */}
                <div>
                  <label className="block text-outline uppercase font-semibold mb-1 text-[11px]">
                    Rajbhasha Hindi Translation (राजभाषा सारांश)
                  </label>
                  <textarea
                    value={hindiSummary}
                    onChange={(e) => setHindiSummary(e.target.value)}
                    rows={2}
                    className="w-full p-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface font-body-md text-xs outline-none focus:border-primary leading-relaxed"
                  />
                </div>

                {/* 5. Classification Row */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-outline uppercase font-semibold mb-1 text-[11px]">
                      Payload Type
                    </label>
                    <select
                      value={resourceType}
                      onChange={(e) => setResourceType(e.target.value)}
                      className="w-full p-2 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface font-semibold"
                    >
                      <option value="DATASET">DATASET</option>
                      <option value="REPORT">REPORT</option>
                      <option value="PUBLICATION">PUBLICATION</option>
                      <option value="PHOTO">PHOTO</option>
                      <option value="VIDEO">VIDEO</option>
                      <option value="ACTIVITY">ACTIVITY</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-outline uppercase font-semibold mb-1 text-[11px]">
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full p-2 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface font-semibold"
                    >
                      <option value="ICE_CORES">ICE_CORES</option>
                      <option value="METEOROLOGY">METEOROLOGY</option>
                      <option value="OCEANOGRAPHY">OCEANOGRAPHY</option>
                      <option value="GLACIOLOGY">GLACIOLOGY</option>
                      <option value="MICROBIAL_GENOMICS">MICROBIAL</option>
                      <option value="SATELLITE_ALBEDO">SATELLITE</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-outline uppercase font-semibold mb-1 text-[11px]">
                      Polar Region
                    </label>
                    <select
                      value={region}
                      onChange={(e) => setRegion(e.target.value)}
                      className="w-full p-2 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface font-semibold"
                    >
                      <option value="ANTARCTICA">ANTARCTICA</option>
                      <option value="ARCTIC">ARCTIC</option>
                      <option value="SOUTHERN_OCEAN">SOUTHERN OCEAN</option>
                      <option value="HIMALAYAS">HIMALAYAS</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-outline uppercase font-semibold mb-1 text-[11px]">
                      Clearance Tier
                    </label>
                    <select
                      value={clearanceTier}
                      onChange={(e) => setClearanceTier(e.target.value)}
                      className="w-full p-2 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface font-semibold"
                    >
                      <option value="TIER_1">Tier 1 (Public)</option>
                      <option value="TIER_2">Tier 2 (Academic)</option>
                      <option value="TIER_3">Tier 3 (PI Sensors)</option>
                      <option value="TIER_4">Tier 4 (Vault Aliquots)</option>
                    </select>
                  </div>
                </div>

                {/* 6. Extracted Keywords & Tags */}
                <div>
                  <label className="block text-outline uppercase font-semibold mb-1 text-[11px]">
                    Taxonomy Keywords &amp; Tags (Comma-Separated)
                  </label>
                  <input
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface font-body-md text-xs outline-none focus:border-primary font-mono"
                  />
                </div>

                {/* 7. File Ingestion Meta Strip */}
                <div className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/30 flex flex-wrap items-center justify-between gap-3 text-xs font-data-tabular">
                  <div className="flex flex-wrap items-center gap-4">
                    <span>
                      Format: <strong className="text-on-surface">{currentItem.fileFormat}</strong>
                    </span>
                    <span>
                      Size: <strong className="text-on-surface">{formatFileSize(currentItem.fileSizeMb)}</strong>
                    </span>
                    <span>
                      Status:{' '}
                      <strong className="text-primary uppercase">{currentItem.status}</strong>
                    </span>
                    {currentItem.dataDisclaimer && (
                      <span className="hidden sm:inline">
                        Engine:{' '}
                        <strong
                          className={
                            isItemFallback(currentItem)
                              ? 'text-amber-400 font-semibold'
                              : 'text-tertiary font-semibold'
                          }
                        >
                          {currentItem.dataDisclaimer}
                        </strong>
                      </span>
                    )}
                  </div>

                  {currentItem.downloadUrl && (
                    <a
                      href={currentItem.downloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline font-semibold flex items-center gap-1"
                    >
                      <span>Download Stored Payload</span>
                      <span className="material-symbols-outlined text-[14px]">download</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
