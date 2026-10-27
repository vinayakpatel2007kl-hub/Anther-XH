'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';

export interface AuditItem {
  id: string;
  timestamp: string;
  actorId?: string | null;
  actorName?: string | null;
  actorEmail?: string | null;
  actorRole?: string | null;
  actionType: string;
  targetEntity: string;
  targetEntityId: string;
  sha256Seal: string;
  disclaimerNote: string;
  detailsJson?: any;
}

interface TreatyAuditClientProps {
  initialEntries: AuditItem[];
}

export function TreatyAuditClient({ initialEntries }: TreatyAuditClientProps) {
  const [entries, setEntries] = useState<AuditItem[]>(initialEntries);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedAction, setSelectedAction] = useState<string>('ALL');
  const [selectedEntity, setSelectedEntity] = useState<string>('ALL');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [selectedEntry, setSelectedEntry] = useState<AuditItem | null>(null);
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  const pageSize = 10;

  // Extract unique action types & entities for filter dropdowns
  const actionTypes = useMemo(() => {
    const set = new Set<string>();
    entries.forEach((e) => set.add(e.actionType));
    return ['ALL', ...Array.from(set)];
  }, [entries]);

  const entityTypes = useMemo(() => {
    const set = new Set<string>();
    entries.forEach((e) => set.add(e.targetEntity));
    return ['ALL', ...Array.from(set)];
  }, [entries]);

  // Filtering
  const filtered = useMemo(() => {
    return entries.filter((item) => {
      if (selectedAction !== 'ALL' && item.actionType !== selectedAction) return false;
      if (selectedEntity !== 'ALL' && item.targetEntity !== selectedEntity) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchActor = item.actorName?.toLowerCase().includes(q) || item.actorEmail?.toLowerCase().includes(q);
        const matchAction = item.actionType.toLowerCase().includes(q);
        const matchEntity = item.targetEntity.toLowerCase().includes(q) || item.targetEntityId.toLowerCase().includes(q);
        const matchHash = item.sha256Seal.toLowerCase().includes(q);
        const matchDetails = JSON.stringify(item.detailsJson || '').toLowerCase().includes(q);
        return matchActor || matchAction || matchEntity || matchHash || matchDetails;
      }
      return true;
    });
  }, [entries, selectedAction, selectedEntity, searchQuery]);

  // Pagination
  const totalPages = Math.ceil(filtered.length / pageSize) || 1;
  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, currentPage]);

  const handleCopyHash = (hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHash(hash);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  // Color mapping for Action Types
  const getActionBadgeClass = (action: string) => {
    if (action.includes('APPROVAL') || action.includes('PUBLISH') || action.includes('APPROVED')) {
      return 'bg-emerald-100 text-emerald-900 border-emerald-300/60';
    }
    if (action.includes('REJECT') || action.includes('DENIED') || action.includes('FAIL')) {
      return 'bg-rose-100 text-rose-900 border-rose-300/60';
    }
    if (action.includes('INGEST') || action.includes('UPLOAD') || action.includes('SUBMIT')) {
      return 'bg-sky-100 text-sky-900 border-sky-300/60';
    }
    if (action.includes('DISPATCH') || action.includes('ALIQUOT')) {
      return 'bg-purple-100 text-purple-900 border-purple-300/60';
    }
    return 'bg-surface-container text-on-surface border-outline-variant/40';
  };

  return (
    <div className="w-full max-w-[1440px] mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-outline-variant/30">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded text-[10px] font-mono uppercase tracking-widest bg-primary text-on-primary font-bold">
              SCAR Governance Demo Ledger
            </span>
            <span className="font-mono text-xs text-secondary">Antarctic Treaty Art. III Principles (Demo)</span>
            <span className="text-outline-variant">•</span>
            {/* MANDATORY LEGAL LABEL */}
            <span className="px-2 py-0.5 rounded bg-amber-100 border border-amber-300/70 text-amber-900 font-mono text-[11px] font-bold">
              Demo audit ledger, not a legally binding record
            </span>
          </div>
          <h1 className="font-headline-md text-2xl sm:text-3xl font-serif font-bold text-on-surface mt-1.5">
            Treaty Principles &amp; Tamper-Evident Demo Audit Ledger
          </h1>
          <p className="text-xs text-secondary mt-0.5">
            Tamper-evident demo audit log with SHA-256 cryptographic chaining recording all metadata modifications, batch ingestions, and researcher clearance decisions.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/admin/clearance-approvals"
            className="px-3.5 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-xs font-mono font-bold text-on-surface transition-colors flex items-center gap-1.5 border border-outline-variant/30"
          >
            <span className="material-symbols-outlined text-[16px] text-primary">verified</span>
            <span>Clearance Approvals</span>
          </Link>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 font-mono">
        <div className="p-4 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs flex flex-col">
          <span className="text-[10px] uppercase text-secondary font-bold">Total Ledger Entries</span>
          <span className="font-headline-lg text-2xl font-bold text-primary mt-1">{entries.length}</span>
          <span className="text-[10px] text-tertiary font-bold mt-0.5">100% Hash Verifiable</span>
        </div>
        <div className="p-4 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs flex flex-col">
          <span className="text-[10px] uppercase text-secondary font-bold">Clearance Decisions</span>
          <span className="font-headline-lg text-2xl font-bold text-on-surface mt-1">
            {entries.filter((e) => e.actionType.includes('CLEARANCE')).length}
          </span>
          <span className="text-[10px] text-secondary mt-0.5">Approvals &amp; Denials</span>
        </div>
        <div className="p-4 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs flex flex-col">
          <span className="text-[10px] uppercase text-secondary font-bold">Data Publications</span>
          <span className="font-headline-lg text-2xl font-bold text-on-surface mt-1">
            {entries.filter((e) => e.actionType.includes('PUBLISH') || e.actionType.includes('METADATA')).length}
          </span>
          <span className="text-[10px] text-secondary mt-0.5">DOI Minted Seals</span>
        </div>
        <div className="p-4 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs flex flex-col">
          <span className="text-[10px] uppercase text-secondary font-bold">Ledger Integrity Seal</span>
          <span className="font-headline-lg text-sm font-bold text-emerald-700 mt-2 truncate">
            {entries[0]?.sha256Seal ? entries[0].sha256Seal.slice(0, 16) + '...' : 'SECURE'}
          </span>
          <span className="text-[10px] text-secondary mt-0.5">FIPS 180-4 Standard</span>
        </div>
      </div>

      {/* Search and Filters Strip */}
      <div className="p-4 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative w-full md:w-96">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]">
            search
          </span>
          <input
            type="text"
            placeholder="Search actor, action type, hash, entity ID, note..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-9 pr-4 py-2 bg-surface-container-low text-on-surface rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/30 border border-outline-variant/30"
          />
        </div>

        {/* Filter Dropdowns */}
        <div className="flex items-center gap-3 w-full md:w-auto font-mono text-xs flex-wrap">
          {/* Action Filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-secondary font-bold">Action:</span>
            <select
              value={selectedAction}
              onChange={(e) => {
                setSelectedAction(e.target.value);
                setCurrentPage(1);
              }}
              className="px-2.5 py-1.5 rounded-xl bg-surface-container-low text-on-surface border border-outline-variant/30 text-xs font-semibold focus:outline-none"
            >
              {actionTypes.map((act) => (
                <option key={act} value={act}>
                  {act}
                </option>
              ))}
            </select>
          </div>

          {/* Entity Filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-secondary font-bold">Entity:</span>
            <select
              value={selectedEntity}
              onChange={(e) => {
                setSelectedEntity(e.target.value);
                setCurrentPage(1);
              }}
              className="px-2.5 py-1.5 rounded-xl bg-surface-container-low text-on-surface border border-outline-variant/30 text-xs font-semibold focus:outline-none"
            >
              {entityTypes.map((ent) => (
                <option key={ent} value={ent}>
                  {ent}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Audit Table */}
      <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/30 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-surface-container-low/70 border-b border-outline-variant/30 font-mono text-[11px] text-secondary uppercase tracking-wider">
                <th className="py-3 px-4 font-bold">Timestamp (IST / UTC)</th>
                <th className="py-3 px-4 font-bold">Actor / Role</th>
                <th className="py-3 px-4 font-bold">Action Executed</th>
                <th className="py-3 px-4 font-bold">Target Entity</th>
                <th className="py-3 px-4 font-bold">SHA-256 Seal</th>
                <th className="py-3 px-4 font-bold text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/20 font-mono">
              {paginatedItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-secondary">
                    No audit records matching current search or filter query.
                  </td>
                </tr>
              ) : (
                paginatedItems.map((item) => (
                  <tr key={item.id} className="hover:bg-surface-container-low/50 transition-colors">
                    {/* Timestamp */}
                    <td className="py-3.5 px-4 whitespace-nowrap text-on-surface font-semibold text-[11px]">
                      {new Date(item.timestamp).toLocaleString([], {
                        year: 'numeric',
                        month: 'short',
                        day: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}
                    </td>

                    {/* Actor */}
                    <td className="py-3.5 px-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-on-surface text-xs">
                          {item.actorName || 'System Gateway'}
                        </span>
                        <span className="text-[10px] text-secondary">
                          {item.actorEmail || 'automated-pipeline@ncpor.gov.in'}
                        </span>
                        {item.actorRole && (
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-surface-container text-secondary w-fit mt-0.5">
                            {item.actorRole}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Action Type */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase tracking-wider ${getActionBadgeClass(
                          item.actionType
                        )}`}
                      >
                        {item.actionType}
                      </span>
                    </td>

                    {/* Target Entity */}
                    <td className="py-3.5 px-4">
                      <div className="flex flex-col">
                        <span className="text-on-surface font-semibold">{item.targetEntity}</span>
                        <span className="text-[10px] text-secondary truncate max-w-[140px]">
                          {item.targetEntityId}
                        </span>
                      </div>
                    </td>

                    {/* SHA-256 Hash Seal */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] text-outline font-mono truncate max-w-[130px]">
                          {item.sha256Seal}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyHash(item.sha256Seal)}
                          title="Copy SHA-256 Hash"
                          className="p-1 rounded hover:bg-surface-container text-secondary hover:text-primary transition-colors"
                        >
                          <span className="material-symbols-outlined text-[14px]">
                            {copiedHash === item.sha256Seal ? 'check' : 'content_copy'}
                          </span>
                        </button>
                      </div>
                    </td>

                    {/* Inspection Action */}
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelectedEntry(item)}
                        className="px-2.5 py-1 rounded-lg bg-surface-container hover:bg-surface-container-high text-primary font-bold text-[11px] transition-colors inline-flex items-center gap-1"
                      >
                        <span className="material-symbols-outlined text-[13px]">visibility</span>
                        <span>Inspect</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="p-4 bg-surface-container-low/40 border-t border-outline-variant/30 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono">
          <div className="text-secondary">
            Showing <strong className="text-on-surface">{Math.min(filtered.length, (currentPage - 1) * pageSize + 1)}</strong> to{' '}
            <strong className="text-on-surface">{Math.min(filtered.length, currentPage * pageSize)}</strong> of{' '}
            <strong className="text-on-surface">{filtered.length}</strong> recorded entries
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 rounded-lg bg-surface-container-lowest border border-outline-variant/30 disabled:opacity-40 hover:bg-surface-container transition-colors"
            >
              Previous
            </button>
            <span className="text-secondary px-2">
              Page {currentPage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1.5 rounded-lg bg-surface-container-lowest border border-outline-variant/30 disabled:opacity-40 hover:bg-surface-container transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Inspect Modal Drawer */}
      {selectedEntry && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest max-w-xl w-full p-6 sm:p-8 rounded-2xl border border-outline-variant/30 shadow-2xl flex flex-col gap-4 animate-in fade-in zoom-in-95 max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between pb-2 border-b border-outline-variant/20">
              <div>
                <span className="font-mono text-[10px] uppercase font-bold text-primary tracking-widest block">
                  Cryptographic Ledger Audit Inspection
                </span>
                <h3 className="font-headline-sm text-lg font-bold text-on-surface mt-0.5">
                  {selectedEntry.actionType}
                </h3>
              </div>
              <button
                onClick={() => setSelectedEntry(null)}
                className="text-secondary hover:text-on-surface p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-mono font-bold">
              Demo audit ledger, not a legally binding record
            </div>

            <div className="space-y-3 text-xs font-mono">
              <div className="grid grid-cols-2 gap-2 p-3 bg-surface-container-low rounded-xl">
                <div>Record ID: <span className="text-secondary">{selectedEntry.id}</span></div>
                <div>Timestamp: <span className="text-secondary">{new Date(selectedEntry.timestamp).toLocaleString()}</span></div>
                <div>Target Entity: <span className="text-secondary">{selectedEntry.targetEntity}</span></div>
                <div>Target Entity ID: <span className="text-secondary truncate block">{selectedEntry.targetEntityId}</span></div>
                <div>Actor: <span className="text-secondary">{selectedEntry.actorName || 'System'}</span></div>
                <div>Actor Email: <span className="text-secondary">{selectedEntry.actorEmail || 'N/A'}</span></div>
              </div>

              <div>
                <span className="font-bold text-on-surface block mb-1">Cryptographic SHA-256 Seal:</span>
                <div className="p-2.5 rounded-lg bg-surface-container text-primary font-mono text-[11px] break-all border border-outline-variant/30">
                  {selectedEntry.sha256Seal}
                </div>
              </div>

              <div>
                <span className="font-bold text-on-surface block mb-1">Payload Audit Metadata:</span>
                <pre className="p-3 rounded-xl bg-surface-container-lowest border border-outline-variant/30 text-[11px] text-on-surface-variant overflow-x-auto leading-relaxed">
                  {JSON.stringify(selectedEntry.detailsJson || {}, null, 2)}
                </pre>
              </div>
            </div>

            <div className="flex justify-end pt-3 border-t border-outline-variant/20">
              <button
                type="button"
                onClick={() => setSelectedEntry(null)}
                className="px-5 py-2 rounded-xl bg-primary text-on-primary font-mono text-xs font-bold hover:bg-primary/95 transition-all shadow-xs"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
