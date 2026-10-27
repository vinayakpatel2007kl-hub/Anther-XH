'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { formatFileSize } from '@/lib/format';

interface IngestedItem {
  id: string;
  datasetId?: string;
  fileName: string;
  fileSizeMb: number;
  format: string;
  status: 'QUEUED' | 'PROCESSING' | 'READY' | 'ERROR';
  progress: number;
  confidenceScore?: number;
  titleSuggestion?: string;
  aiNotice?: string;
  error?: string;
}

export function IngestClient() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [queue, setQueue] = useState<IngestedItem[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  // Upload handler for a single file
  const processUpload = async (file: File) => {
    const tempId = `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const fileSizeMb = Number((file.size / (1024 * 1024)).toFixed(4));
    const extension = file.name.split('.').pop()?.toUpperCase() || 'FILE';

    const newItem: IngestedItem = {
      id: tempId,
      fileName: file.name,
      fileSizeMb,
      format: extension,
      status: 'QUEUED',
      progress: 15,
    };

    setQueue((prev) => [newItem, ...prev]);

    try {
      // Advance to processing state
      setQueue((prev) =>
        prev.map((it) =>
          it.id === tempId ? { ...it, status: 'PROCESSING', progress: 45 } : it
        )
      );

      const formData = new FormData();
      formData.append('file', file);

      // Simulate step progress
      const progressTimer = setInterval(() => {
        setQueue((prev) =>
          prev.map((it) =>
            it.id === tempId && it.progress < 85
              ? { ...it, progress: it.progress + 10 }
              : it
          )
        );
      }, 500);

      const res = await fetch('/api/admin/ingest', {
        method: 'POST',
        body: formData,
      });

      clearInterval(progressTimer);

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Ingestion failed');
      }

      const data = await res.json();

      setQueue((prev) =>
        prev.map((it) =>
          it.id === tempId
            ? {
                ...it,
                datasetId: data.datasetId,
                status: 'READY',
                progress: 100,
                confidenceScore: data.extracted?.confidenceScore || 95.0,
                titleSuggestion: data.extracted?.title || file.name,
                aiNotice: data.extracted?.aiNotice || 'AI metadata ready',
              }
            : it
        )
      );
    } catch (err: any) {
      setQueue((prev) =>
        prev.map((it) =>
          it.id === tempId
            ? {
                ...it,
                status: 'ERROR',
                progress: 100,
                error: err?.message || 'Ingestion error',
              }
            : it
        )
      );
    }
  };

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setIsUploading(true);
    Array.from(files).forEach((f) => processUpload(f));
    setIsUploading(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  // Create and upload a sample scientific polar PDF
  const handleUploadSamplePdf = async () => {
    const sampleContent = `%PDF-1.4
1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj
2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj
3 0 obj<</Type/Page/MediaBox[0 0 612 792]/Parent 2 0 R/Resources<<>>/Contents 4 0 R>>endobj
4 0 obj<</Length 180>>stream
BT /F1 14 Tf 40 700 Td (National Centre for Polar and Ocean Research - NCPOR) Tj
/F1 12 Tf 0 -30 Td (Study: 43-ISEA Larsemann Hills Ice Core Stable Oxygen Isotope Stratigraphy) Tj
ET
endstream
endobj
xref
0 5
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000216 00000 n 
trailer<</Size 5/Root 1 0 R>>
startxref
450
%%EOF`;
    const blob = new Blob([sampleContent], { type: 'application/pdf' });
    const file = new File([blob], '43-ISEA-Larsemann-Hills-Core-Stratigraphy.pdf', {
      type: 'application/pdf',
    });
    processUpload(file);
  };

  // Create and upload a sample CSV dataset
  const handleUploadSampleCsv = async () => {
    const csvContent = `Depth_m,Age_cal_BP,Delta_18O_permil,Methane_ppb,Dust_particles_per_ml
10.2,120,-34.82,680.5,1420
25.6,350,-35.15,692.1,1680
50.8,980,-35.80,705.4,1950
74.2,2150,-34.80,710.2,2140
102.5,3400,-36.20,685.0,2480`;
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const file = new File([blob], 'IND-BH-2024-CFA-Picarro-Isotopes.csv', {
      type: 'text/csv',
    });
    processUpload(file);
  };

  const readyCount = queue.filter((it) => it.status === 'READY').length;

  return (
    <div className="flex flex-col gap-8">
      {/* Workflow Progress Stepper */}
      <div className="bg-surface-container-lowest p-4 rounded-2xl border border-outline-variant/30 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Step 1: Active */}
          <div className="flex items-center gap-3 p-3 rounded-xl bg-secondary-container text-on-secondary-fixed">
            <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold text-xs shrink-0">
              01
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-label-sm text-[10px] uppercase tracking-wider text-secondary">
                Phase 1 · Active
              </span>
              <span className="font-bold text-xs truncate">Batch Upload &amp; Ingestion</span>
            </div>
            <span className="ml-auto w-2 h-2 rounded-full bg-primary animate-ping" />
          </div>

          {/* Step 2: AI Metadata */}
          <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-container-low text-on-surface-variant">
            <div className="w-8 h-8 rounded-full bg-surface-container-highest text-on-surface-variant flex items-center justify-center font-semibold text-xs shrink-0">
              02
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-label-sm text-[10px] uppercase tracking-wider text-outline">
                Phase 2
              </span>
              <span className="font-semibold text-xs truncate">AI Metadata Extraction</span>
            </div>
            {readyCount > 0 && (
              <span className="ml-auto px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary-fixed text-on-primary-fixed">
                {readyCount} ready
              </span>
            )}
          </div>

          {/* Step 3: Treaty Art. III */}
          <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-container-low/50 text-outline">
            <div className="w-8 h-8 rounded-full bg-surface-container-high text-outline flex items-center justify-center font-semibold text-xs shrink-0">
              03
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-label-sm text-[10px] uppercase tracking-wider text-outline">
                Phase 3
              </span>
              <span className="font-medium text-xs truncate">Treaty Art. III Alignment (Demo)</span>
            </div>
          </div>

          {/* Step 4: Publish */}
          <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-container-low/50 text-outline">
            <div className="w-8 h-8 rounded-full bg-surface-container-high text-outline flex items-center justify-center font-semibold text-xs shrink-0">
              04
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-label-sm text-[10px] uppercase tracking-wider text-outline">
                Phase 4
              </span>
              <span className="font-medium text-xs truncate">Publish to Knowledge Lake</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Drag & Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`group relative rounded-2xl bg-surface-container-lowest p-8 md:p-12 shadow-xs border-2 border-dashed transition-all duration-300 cursor-pointer text-center ${
          isDragging
            ? 'border-primary bg-primary-fixed/20 shadow-md'
            : 'border-outline-variant/60 hover:border-primary hover:bg-surface-container-low/60'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
          accept=".pdf,.csv,.docx,.doc,.jpg,.jpeg,.png,.webp,.tiff,.mp4,.mov,.webm,.nc,.nc4"
        />

        <div className="flex flex-col items-center justify-center max-w-xl mx-auto">
          {/* Cloud Upload Icon */}
          <div className="w-20 h-20 rounded-2xl bg-secondary-container text-on-secondary-fixed flex items-center justify-center shadow-xs mb-4 group-hover:scale-105 group-hover:bg-primary-fixed transition-all">
            <span className="material-symbols-outlined text-[42px] text-primary">cloud_upload</span>
          </div>

          <h2 className="font-headline-sm text-lg md:text-xl font-serif text-on-surface font-semibold">
            Drag and drop polar datasets, NetCDF files, or reports here
          </h2>

          <p className="font-body-sm text-secondary text-xs mt-2 max-w-lg leading-relaxed">
            or <span className="text-primary font-bold underline underline-offset-4">browse files</span> from your local workstation (Supported: PDF, CSV, DOCX, Images, Video, NetCDF • Max: 50MB per stream)
          </p>

          {/* Validation Badges */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-[11px] font-label-sm text-on-surface-variant">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container">
              <span className="material-symbols-outlined text-[14px] text-tertiary">verified</span>
              Automated CF-Metadata &amp; Ingestion Linting
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container">
              <span className="material-symbols-outlined text-[14px] text-primary">auto_awesome</span>
              Gemini AI Extraction Active
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container">
              <span className="material-symbols-outlined text-[14px] text-tertiary">fingerprint</span>
              SHA-256 Demo Checksum
            </span>
          </div>

          {/* One-click Sample Ingest Buttons */}
          <div className="mt-6 pt-4 border-t border-outline-variant/30 flex flex-wrap items-center justify-center gap-2" onClick={(e) => e.stopPropagation()}>
            <span className="text-[11px] text-outline uppercase font-semibold">Test with Sample:</span>
            <button
              type="button"
              onClick={handleUploadSamplePdf}
              className="px-3 py-1.5 rounded-lg bg-surface-container-high hover:bg-surface-variant text-on-surface text-xs font-semibold flex items-center gap-1 transition-colors"
            >
              <span className="material-symbols-outlined text-[15px] text-error">picture_as_pdf</span>
              <span>Sample Polar Ice Core PDF</span>
            </button>
            <button
              type="button"
              onClick={handleUploadSampleCsv}
              className="px-3 py-1.5 rounded-lg bg-surface-container-high hover:bg-surface-variant text-on-surface text-xs font-semibold flex items-center gap-1 transition-colors"
            >
              <span className="material-symbols-outlined text-[15px] text-tertiary">table_chart</span>
              <span>Sample Picarro Isotope CSV</span>
            </button>
          </div>
        </div>
      </div>

      {/* Active Ingestion Queue & Telemetry Table */}
      {queue.length > 0 && (
        <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs overflow-hidden flex flex-col">
          <div className="p-4 sm:p-5 border-b border-outline-variant/20 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">queue</span>
              <h3 className="font-headline-sm text-base font-serif font-semibold text-on-surface">
                Session Ingestion Pipeline ({queue.length})
              </h3>
            </div>
            {readyCount > 0 && (
              <Link
                href="/admin/review"
                className="px-3.5 py-1.5 rounded-lg bg-primary text-on-primary font-bold text-xs flex items-center gap-1.5 shadow-xs"
              >
                <span>Proceed to Review ({readyCount} Ready)</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </Link>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-data-tabular">
              <thead>
                <tr className="border-b border-outline-variant/30 bg-surface-container-low/40 text-outline uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Filename &amp; Format</th>
                  <th className="py-3 px-3">Size</th>
                  <th className="py-3 px-3">Pipeline Status</th>
                  <th className="py-3 px-3">AI Suggestion</th>
                  <th className="py-3 px-3">Confidence</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/20">
                {queue.map((item) => (
                  <tr key={item.id} className="hover:bg-surface-container-low/60 transition-colors">
                    {/* Filename & Format */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-[#0B1F33] text-on-primary border-l-2 border-tertiary-container">
                          {item.format}
                        </span>
                        <span className="font-semibold text-on-surface truncate max-w-xs">
                          {item.fileName}
                        </span>
                      </div>
                    </td>

                    {/* Size */}
                    <td className="py-3 px-3 text-secondary font-data-tabular">
                      {formatFileSize(item.fileSizeMb)}
                    </td>

                    {/* Pipeline Status & Progress */}
                    <td className="py-3 px-3">
                      <div className="flex flex-col gap-1 w-32">
                        <div className="flex items-center justify-between">
                          <span
                            className={`text-[10px] font-bold uppercase ${
                              item.status === 'READY'
                                ? 'text-tertiary'
                                : item.status === 'PROCESSING'
                                ? 'text-primary'
                                : item.status === 'ERROR'
                                ? 'text-error'
                                : 'text-outline'
                            }`}
                          >
                            {item.status}
                          </span>
                          <span className="text-[10px] text-outline font-data-tabular">
                            {item.progress}%
                          </span>
                        </div>
                        <div className="w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              item.status === 'READY'
                                ? 'bg-tertiary'
                                : item.status === 'ERROR'
                                ? 'bg-error'
                                : 'bg-primary'
                            }`}
                            style={{ width: `${item.progress}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    {/* AI Suggestion */}
                    <td className="py-3 px-3 max-w-sm">
                      {item.titleSuggestion ? (
                        <div className="flex flex-col">
                          <span className="font-semibold text-on-surface truncate">
                            {item.titleSuggestion}
                          </span>
                          <span className="text-[10px] text-tertiary font-mono">
                            {item.aiNotice}
                          </span>
                        </div>
                      ) : item.error ? (
                        <span className="text-error text-xs">{item.error}</span>
                      ) : (
                        <span className="text-outline text-xs animate-pulse">
                          Extracting metadata via Gemini...
                        </span>
                      )}
                    </td>

                    {/* Confidence */}
                    <td className="py-3 px-3 font-semibold text-on-surface">
                      {item.confidenceScore ? `${item.confidenceScore}%` : '—'}
                    </td>

                    {/* Action */}
                    <td className="py-3 px-4 text-right">
                      {item.status === 'READY' && item.datasetId ? (
                        <Link
                          href={`/admin/review/${item.datasetId}`}
                          className="px-3 py-1.5 rounded-lg bg-primary hover:bg-primary/95 text-on-primary font-bold text-xs inline-flex items-center gap-1 shadow-xs transition-all"
                        >
                          <span>Review</span>
                          <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                        </Link>
                      ) : item.status === 'PROCESSING' ? (
                        <span className="text-xs text-primary font-semibold animate-pulse">
                          Parsing...
                        </span>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
