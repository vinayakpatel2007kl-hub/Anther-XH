'use client';

import React, { useState } from 'react';

interface CitationModalProps {
  title: string;
  doi: string;
  authors: string;
  year: number;
}

export function CitationModal({ title, doi, authors, year }: CitationModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [format, setFormat] = useState<'APA' | 'BibTeX' | 'RIS' | 'DataCite'>('BibTeX');
  const [copied, setCopied] = useState(false);

  const citations = {
    APA: `${authors} (${year}). ${title} [Data set]. National Centre for Polar and Ocean Research (NCPOR). https://doi.org/${doi}`,
    BibTeX: `@misc{ncpor_${doi.replace(/[^a-zA-Z0-9]/g, '_')},
  author = {${authors}},
  title = {{${title}}},
  year = {${year}},
  publisher = {National Centre for Polar and Ocean Research (NCPOR)},
  doi = {${doi}},
  url = {https://doi.org/${doi}}
}`,
    RIS: `TY  - DATA
T1  - ${title}
AU  - ${authors}
PY  - ${year}
PB  - National Centre for Polar and Ocean Research
DO  - ${doi}
UR  - https://doi.org/${doi}
ER  - `,
    DataCite: `<?xml version="1.0" encoding="UTF-8"?>
<resource xmlns="http://datacite.org/schema/kernel-4">
  <identifier identifierType="DOI">${doi}</identifier>
  <creators><creator><creatorName>${authors}</creatorName></creator></creators>
  <titles><title>${title}</title></titles>
  <publisher>National Centre for Polar and Ocean Research</publisher>
  <publicationYear>${year}</publicationYear>
  <resourceType resourceTypeGeneral="Dataset">Ice Core Stratigraphy</resourceType>
</resource>`,
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(citations[format]);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="px-3.5 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface font-label-md text-xs flex items-center gap-1.5 transition-colors border border-outline-variant/30"
      >
        <span className="material-symbols-outlined text-[16px]">format_quote</span>
        <span>Cite Dataset</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#081d30]/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-surface-container-lowest rounded-2xl border border-primary-container/40 p-6 max-w-xl w-full shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-outline-variant/30 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[22px]">format_quote</span>
                <h3 className="font-headline-sm text-headline-sm text-on-surface font-serif">
                  DataCite DOI Citation Generator
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-outline hover:text-on-surface text-lg font-bold"
              >
                ✕
              </button>
            </div>

            {/* Format Selector Tabs */}
            <div className="flex items-center gap-1.5 bg-surface-container-low p-1 rounded-xl mb-4 text-xs font-label-md">
              {(['BibTeX', 'APA', 'RIS', 'DataCite'] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setFormat(fmt)}
                  className={`px-3 py-1.5 rounded-lg transition-colors font-bold ${
                    format === fmt
                      ? 'bg-primary text-on-primary shadow-xs'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>

            {/* Code Box */}
            <div className="relative p-4 rounded-xl bg-[#081d30] text-primary-fixed font-mono text-xs overflow-x-auto max-h-60 border border-primary-fixed/20 mb-4 whitespace-pre">
              {citations[format]}
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-outline font-data-tabular">DOI: {doi} (Demo ID / not a registered DOI)</span>
              <button
                type="button"
                onClick={handleCopy}
                className="px-5 py-2 rounded-lg bg-primary hover:bg-primary/95 text-on-primary font-label-md font-semibold flex items-center gap-1.5 shadow-sm transition-all"
              >
                <span className="material-symbols-outlined text-[16px]">
                  {copied ? 'check' : 'content_copy'}
                </span>
                <span>{copied ? 'Copied!' : 'Copy to Clipboard'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
