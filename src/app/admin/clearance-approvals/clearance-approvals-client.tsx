'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export interface ClearanceItem {
  id: string;
  userId: string;
  requestedTier: string;
  currentTier: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  projectTitle: string;
  grantNumber: string;
  fundingAgency: string;
  justification: string;
  documentName?: string | null;
  documentUrl?: string | null;
  reviewerNote?: string | null;
  reviewedAt?: string | Date | null;
  createdAt: string | Date;
  user: {
    id: string;
    name?: string | null;
    email: string;
    institution?: string | null;
    department?: string | null;
    designation?: string | null;
    orcidId?: string | null;
    clearanceTier: string;
    approvalStatus: string;
  };
}

interface ClearanceApprovalsClientProps {
  initialRequests: ClearanceItem[];
  adminUser: {
    name?: string | null;
    email?: string | null;
    role?: string;
  };
}

export function ClearanceApprovalsClient({
  initialRequests,
  adminUser,
}: ClearanceApprovalsClientProps) {
  const router = useRouter();
  const [requests, setRequests] = useState<ClearanceItem[]>(initialRequests);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [activeDecisionModal, setActiveDecisionModal] = useState<{
    request: ClearanceItem;
    action: 'APPROVE' | 'REJECT';
  } | null>(null);

  const [decisionNote, setDecisionNote] = useState<string>('');
  const [selectedTier, setSelectedTier] = useState<string>('TIER_2');
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [errorToast, setErrorToast] = useState<string | null>(null);

  // Filter requests
  const filtered = requests.filter((r) => {
    if (filterStatus !== 'ALL' && r.status !== filterStatus) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = r.user.name?.toLowerCase().includes(q);
      const matchEmail = r.user.email?.toLowerCase().includes(q);
      const matchInst = r.user.institution?.toLowerCase().includes(q);
      const matchGrant = r.grantNumber?.toLowerCase().includes(q);
      const matchTitle = r.projectTitle?.toLowerCase().includes(q);
      const matchOrcid = r.user.orcidId?.toLowerCase().includes(q);
      return matchName || matchEmail || matchInst || matchGrant || matchTitle || matchOrcid;
    }
    return true;
  });

  const pendingCount = requests.filter((r) => r.status === 'PENDING').length;
  const approvedCount = requests.filter((r) => r.status === 'APPROVED').length;
  const rejectedCount = requests.filter((r) => r.status === 'REJECTED').length;

  const handleOpenDecision = (request: ClearanceItem, action: 'APPROVE' | 'REJECT') => {
    setActiveDecisionModal({ request, action });
    setSelectedTier(request.requestedTier);
    setDecisionNote(
      action === 'APPROVE'
        ? `Grant verification verified under MoES guidelines. Approved for ${request.requestedTier} access.`
        : 'Missing formal institutional endorsement letter. Please re-apply with signed dean/director approval.'
    );
  };

  const handleExecuteDecision = async () => {
    if (!activeDecisionModal) return;
    setIsProcessing(true);
    setErrorToast(null);

    const { request, action } = activeDecisionModal;

    try {
      const res = await fetch('/api/admin/clearance-approvals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestId: request.id,
          action,
          reviewerNote: decisionNote,
          assignedTier: selectedTier,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorToast(data.error || 'Failed to process decision.');
        setIsProcessing(false);
        return;
      }

      // Update state locally
      setRequests((prev) =>
        prev.map((r) =>
          r.id === request.id
            ? {
                ...r,
                status: action === 'APPROVE' ? 'APPROVED' : 'REJECTED',
                reviewerNote: decisionNote,
                reviewedAt: new Date().toISOString(),
                user: {
                  ...r.user,
                  approvalStatus: action === 'APPROVE' ? 'APPROVED' : 'REJECTED',
                  clearanceTier: action === 'APPROVE' ? selectedTier : r.user.clearanceTier,
                },
              }
            : r
        )
      );

      setSuccessToast(data.message || 'Clearance decision successfully executed and logged to audit ledger.');
      setActiveDecisionModal(null);
      setTimeout(() => setSuccessToast(null), 5000);
    } catch (err: any) {
      setErrorToast(err.message || 'Network error executing decision.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="w-full max-w-[1440px] mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-6">
      {/* Top Banner / Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-outline-variant/30">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded text-[10px] font-mono uppercase tracking-widest bg-error text-on-error font-bold">
              ADMIN ONLY
            </span>
            <span className="font-mono text-xs text-secondary">ICSAC Security Protocol</span>
          </div>
          <h1 className="font-headline-md text-2xl sm:text-3xl font-serif font-bold text-on-surface mt-1">
            Researcher Credential &amp; Clearance Approvals
          </h1>
          <p className="text-xs text-secondary mt-0.5">
            Authenticate pending institutional researcher registrations, verify grant charters, and execute Tier 1 through Tier 4 clearances.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/treaty-audit"
            className="px-3.5 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-xs font-mono font-bold text-on-surface transition-colors flex items-center gap-1.5 border border-outline-variant/30"
          >
            <span className="material-symbols-outlined text-[16px] text-primary">history</span>
            <span>View Treaty Audit Ledger</span>
          </Link>
        </div>
      </div>

      {/* Toast Notifications */}
      {successToast && (
        <div className="p-4 rounded-xl bg-tertiary-container/30 border border-tertiary/40 text-on-surface text-xs font-mono flex items-center justify-between gap-3 animate-in fade-in">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-tertiary text-[18px]">check_circle</span>
            <span>{successToast}</span>
          </div>
          <button onClick={() => setSuccessToast(null)} className="text-secondary hover:text-on-surface">
            ✕
          </button>
        </div>
      )}

      {errorToast && (
        <div className="p-4 rounded-xl bg-error-container/40 border border-error/40 text-on-surface text-xs font-mono flex items-center justify-between gap-3 animate-in fade-in">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-error text-[18px]">error</span>
            <span>{errorToast}</span>
          </div>
          <button onClick={() => setErrorToast(null)} className="text-secondary hover:text-on-surface">
            ✕
          </button>
        </div>
      )}

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs flex flex-col justify-between">
          <span className="font-mono text-xs uppercase tracking-widest text-secondary font-bold">
            Pending Review
          </span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="font-headline-lg text-3xl font-bold text-amber-600 font-mono">
              {pendingCount}
            </span>
            <span className="text-xs text-secondary">Awaiting Decision</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs flex flex-col justify-between">
          <span className="font-mono text-xs uppercase tracking-widest text-secondary font-bold">
            Approved Tiers
          </span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="font-headline-lg text-3xl font-bold text-tertiary font-mono">
              {approvedCount}
            </span>
            <span className="text-xs text-secondary">Active Credentials</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs flex flex-col justify-between">
          <span className="font-mono text-xs uppercase tracking-widest text-secondary font-bold">
            Rejected
          </span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="font-headline-lg text-3xl font-bold text-secondary font-mono">
              {rejectedCount}
            </span>
            <span className="text-xs text-secondary">Incomplete / Denied</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs flex flex-col justify-between">
          <span className="font-mono text-xs uppercase tracking-widest text-secondary font-bold">
            Auditing Standard
          </span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="font-headline-lg text-xl font-bold text-primary font-mono">
              SHA-256
            </span>
            <span className="text-xs text-secondary">Cryptographic Ledger</span>
          </div>
        </div>
      </div>

      {/* Search and Filters Toolbar */}
      <div className="p-4 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full sm:w-80">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]">
            search
          </span>
          <input
            type="text"
            placeholder="Search researcher, ORCID, institution, grant..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-surface-container-low text-on-surface rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/30 border border-outline-variant/30"
          />
        </div>

        {/* Status Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto p-1 bg-surface-container rounded-xl text-xs font-mono">
          {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                filterStatus === st
                  ? 'bg-surface-container-lowest text-primary shadow-xs'
                  : 'text-secondary hover:text-on-surface'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Clearance Requests List / Table */}
      <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/30 shadow-xs overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center gap-3 text-secondary font-mono text-xs">
            <span className="material-symbols-outlined text-[36px] text-outline">inbox</span>
            <span>No clearance applications matching current filter criteria.</span>
          </div>
        ) : (
          <div className="divide-y divide-outline-variant/20">
            {filtered.map((item) => {
              const isPending = item.status === 'PENDING';
              const isApproved = item.status === 'APPROVED';
              const isRejected = item.status === 'REJECTED';

              return (
                <div key={item.id} className="p-5 sm:p-6 hover:bg-surface-container-low/40 transition-colors flex flex-col gap-4">
                  {/* Top Row: Researcher details & status badge */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-headline-sm text-base font-bold text-on-surface">
                          {item.user.name || 'Unnamed Researcher'}
                        </h3>
                        <span className="text-xs text-secondary font-mono">({item.user.email})</span>
                        {item.user.orcidId && (
                          <span className="px-2 py-0.5 rounded bg-[#A6CE39]/15 text-[#325d0d] font-mono text-[10px] font-bold">
                            ORCID: {item.user.orcidId}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-secondary">
                        <strong>{item.user.institution || 'Institutional Affiliation Pending'}</strong>
                        {item.user.department && ` • ${item.user.department}`}
                        {item.user.designation && ` • ${item.user.designation}`}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-start">
                      <span
                        className={`px-2.5 py-1 rounded-md font-mono text-[11px] font-bold uppercase tracking-wider ${
                          isPending
                            ? 'bg-amber-100 text-amber-900 border border-amber-300/60'
                            : isApproved
                            ? 'bg-emerald-100 text-emerald-900 border border-emerald-300/60'
                            : 'bg-rose-100 text-rose-900 border border-rose-300/60'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                  </div>

                  {/* Middle Row: Project Grant & Tier Request Details */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3.5 rounded-xl bg-surface-container-low text-xs font-mono">
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] uppercase font-bold text-secondary">Research Charter / Project</span>
                      <span className="text-on-surface font-semibold line-clamp-2">{item.projectTitle}</span>
                      <span className="text-[11px] text-secondary">Grant Ref: {item.grantNumber}</span>
                    </div>

                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] uppercase font-bold text-secondary">Clearance Tier Level</span>
                      <div className="flex items-center gap-2">
                        <span className="text-primary font-bold">{item.requestedTier}</span>
                        <span className="text-[10px] text-secondary">(Current: {item.currentTier})</span>
                      </div>
                      <span className="text-[11px] text-secondary">Agency: {item.fundingAgency}</span>
                    </div>

                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] uppercase font-bold text-secondary">Endorsement Document</span>
                      <div className="flex items-center gap-1.5 text-primary font-bold">
                        <span className="material-symbols-outlined text-[16px]">attach_file</span>
                        <span className="truncate">{item.documentName || 'Endorsement_Letter.pdf'}</span>
                      </div>
                      <span className="text-[10px] text-secondary">
                        Submitted: {new Date(item.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {/* Scientific Justification Statement */}
                  <div className="text-xs text-on-surface-variant leading-relaxed">
                    <span className="font-mono font-bold text-secondary">Research Scope Justification: </span>
                    {item.justification}
                  </div>

                  {/* Reviewer Note if already reviewed */}
                  {item.reviewerNote && (
                    <div className="p-3 rounded-lg bg-surface-container border border-outline-variant/20 text-xs font-mono text-secondary">
                      <strong>Admin Note: </strong> {item.reviewerNote}
                      {item.reviewedAt && (
                        <span className="ml-2 text-[10px] text-outline">
                          (Evaluated: {new Date(item.reviewedAt).toLocaleString()})
                        </span>
                      )}
                    </div>
                  )}

                  {/* Actions Bar */}
                  {isPending && (
                    <div className="flex items-center justify-end gap-3 pt-2 border-t border-outline-variant/20">
                      <button
                        type="button"
                        onClick={() => handleOpenDecision(item, 'REJECT')}
                        className="px-4 py-2 rounded-xl bg-error-container/30 hover:bg-error-container/60 text-error font-mono text-xs font-bold transition-colors flex items-center gap-1.5"
                      >
                        <span className="material-symbols-outlined text-[16px]">close</span>
                        <span>Reject Application</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleOpenDecision(item, 'APPROVE')}
                        className="px-5 py-2 rounded-xl bg-primary hover:bg-primary/95 text-on-primary font-mono text-xs font-bold shadow-xs transition-all flex items-center gap-1.5"
                      >
                        <span className="material-symbols-outlined text-[16px]">verified</span>
                        <span>Approve Clearance</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Decision Modal */}
      {activeDecisionModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest max-w-lg w-full p-6 sm:p-8 rounded-2xl border border-outline-variant/30 shadow-2xl flex flex-col gap-5 animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between">
              <div>
                <span className="font-mono text-[10px] uppercase font-bold text-primary tracking-widest block">
                  Antarctic Treaty Article III Audit Decision (Demo)
                </span>
                <h3 className="font-headline-md text-xl font-bold font-serif text-on-surface mt-0.5">
                  {activeDecisionModal.action === 'APPROVE'
                    ? 'Approve Researcher Clearance'
                    : 'Reject Clearance Application'}
                </h3>
              </div>
              <button
                onClick={() => setActiveDecisionModal(null)}
                className="text-secondary hover:text-on-surface p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-surface-container-low text-xs font-mono space-y-1">
              <div>Applicant: <strong className="text-on-surface">{activeDecisionModal.request.user.name}</strong></div>
              <div>Email: <strong className="text-on-surface">{activeDecisionModal.request.user.email}</strong></div>
              <div>Affiliation: <strong className="text-on-surface">{activeDecisionModal.request.user.institution}</strong></div>
              <div>Requested: <strong className="text-primary">{activeDecisionModal.request.requestedTier}</strong></div>
            </div>

            {/* Approved Tier Selection */}
            {activeDecisionModal.action === 'APPROVE' && (
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-mono font-bold text-on-surface">
                  Assign Approved Clearance Tier:
                </label>
                <select
                  value={selectedTier}
                  onChange={(e) => setSelectedTier(e.target.value)}
                  className="w-full bg-surface-container-low text-on-surface rounded-xl p-2.5 text-xs font-mono font-semibold border border-outline-variant/30 focus:outline-none"
                >
                  <option value="TIER_2">Tier 2: Academic &amp; Research Access</option>
                  <option value="TIER_3">Tier 3: Principal Investigator (Raw Sensors)</option>
                  <option value="TIER_4">Tier 4: Physical Specimen Aliquots (-20°C Vault)</option>
                  <option value="TIER_1">Tier 1: Open Public Only</option>
                </select>
              </div>
            )}

            {/* Decision Rationale Note */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-mono font-bold text-on-surface">
                Administrative Decision Note / Rationale: <span className="text-error">*</span>
              </label>
              <textarea
                rows={3}
                value={decisionNote}
                onChange={(e) => setDecisionNote(e.target.value)}
                placeholder="Enter formal justification note to record in the permanent audit ledger..."
                className="w-full bg-surface-container-low text-on-surface rounded-xl p-3 text-xs border border-outline-variant/30 focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
              <span className="text-[10px] text-secondary font-mono">
                This note will be recorded to the tamper-evident demo audit log with SHA-256 chaining.
              </span>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-outline-variant/20">
              <button
                type="button"
                onClick={() => setActiveDecisionModal(null)}
                className="px-4 py-2 rounded-xl bg-surface-container text-xs font-mono font-semibold text-secondary hover:text-on-surface transition-colors"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={isProcessing}
                onClick={handleExecuteDecision}
                className={`px-5 py-2.5 rounded-xl font-mono text-xs font-bold shadow-xs transition-all flex items-center gap-2 ${
                  activeDecisionModal.action === 'APPROVE'
                    ? 'bg-primary hover:bg-primary/95 text-on-primary'
                    : 'bg-error hover:bg-error/95 text-on-error'
                }`}
              >
                {isProcessing ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Sealing Ledger...</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[16px]">verified</span>
                    <span>Confirm &amp; Record Decision</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
