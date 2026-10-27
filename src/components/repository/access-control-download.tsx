'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { formatFileSize } from '@/lib/format';

interface AccessControlDownloadProps {
  dataset: {
    id: string;
    slug: string;
    title: string;
    downloadUrl: string;
    fileSizeMb: number;
    fileFormat: string;
    clearanceTier: string;
  };
  user: {
    id: string;
    name?: string | null;
    email: string;
    role: string;
    clearanceTier: string;
    approvalStatus?: string | null;
  } | null;
}

const TIER_RANK: Record<string, number> = {
  TIER_1: 1,
  TIER_2: 2,
  TIER_3: 3,
  TIER_4: 4,
};

export function AccessControlDownload({ dataset, user }: AccessControlDownloadProps) {
  const [showRequestSuccess, setShowRequestSuccess] = useState(false);
  const [requestJustification, setRequestJustification] = useState('');
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const requiredTier = dataset.clearanceTier || 'TIER_1';
  const requiredRank = TIER_RANK[requiredTier] || 1;

  const isAdminOrCurator = user?.role === 'ADMIN' || user?.role === 'CURATOR';
  const userRank = isAdminOrCurator ? 4 : (TIER_RANK[user?.clearanceTier || 'TIER_1'] || 1);
  const isApproved = user?.approvalStatus === 'APPROVED' || isAdminOrCurator;
  const isPending = user?.approvalStatus === 'PENDING';

  // Can download if:
  // 1. Required tier is TIER_1 (Open Public Access)
  // 2. User is logged in, approved, and has sufficient rank
  const canDownload =
    requiredRank === 1 ||
    (Boolean(user) && isApproved && userRank >= requiredRank);

  const handleQuickClearanceRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSubmitting(true);

    try {
      // Create request via registration or clearance request
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: user.name || 'Researcher',
          email: user.email,
          password: 'Password123!', // Keep existing or request
          institution: 'National Polar Institute',
          orcidId: '0000-0002-1825-0097',
          projectTitle: `Access Elevation Request for ${dataset.title}`,
          moesGrantRef: 'MOES-ELEVATION-REQ',
          requestedTier: requiredTier,
          justification: requestJustification || `Elevated access requested to download ${dataset.title} (${requiredTier}).`,
        }),
      });

      setShowRequestSuccess(true);
      setShowRequestModal(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // =========================================================================
  // CASE 1: UNLOCKED STATE (PUBLIC OR USER HAS APPROVED TIER CLEARANCE)
  // =========================================================================
  if (canDownload) {
    return (
      <div className="flex flex-col sm:flex-row items-center gap-3">
        {requiredRank > 1 && (
          <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-900 border border-emerald-300/60 font-mono text-[11px] font-bold">
            <span className="material-symbols-outlined text-[14px] text-emerald-700">shield</span>
            <span>{requiredTier} Clearance Active (Demo)</span>
          </span>
        )}

        <a
          href={dataset.downloadUrl}
          download
          className="px-5 py-2.5 rounded-xl bg-[#F5A524] hover:bg-[#e09315] text-[#081d30] font-label-md font-bold text-xs flex items-center gap-2 shadow-sm transition-all"
        >
          <span className="material-symbols-outlined text-[18px]">file_download</span>
          <span>
            Download Payload ({dataset.fileFormat} • {formatFileSize(dataset.fileSizeMb)})
          </span>
        </a>
      </div>
    );
  }

  // =========================================================================
  // CASE 2: LOCKED - NOT LOGGED IN
  // =========================================================================
  if (!user) {
    return (
      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
            <span className="material-symbols-outlined text-[18px]">lock</span>
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-amber-950 uppercase tracking-wider text-[11px]">
              {requiredTier === 'TIER_2'
                ? 'Registered Research Clearance Required (Tier 2)'
                : `Restricted Access • ${requiredTier} Clearance Required`}
            </span>
            <span className="text-secondary text-[11px] leading-relaxed mt-0.5">
              {requiredTier === 'TIER_2'
                ? 'This NetCDF matrix and AWS telemetry requires an authenticated researcher account.'
                : `Access to raw 1-second telemetry and physical aliquots requires approved ${requiredTier} credentials.`}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href={`/login?callbackUrl=${encodeURIComponent(`/repository/${dataset.slug}`)}`}
            className="px-4 py-2 rounded-xl bg-primary hover:bg-primary/95 text-on-primary font-bold text-xs shadow-xs transition-all flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[16px]">login</span>
            <span>Sign In to Access</span>
          </Link>

          <Link
            href="/register"
            className="px-3.5 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-semibold text-xs border border-outline-variant/40 transition-colors"
          >
            Register
          </Link>
        </div>
      </div>
    );
  }

  // =========================================================================
  // CASE 3: LOCKED - LOGGED IN BUT REGISTRATION IS PENDING
  // =========================================================================
  if (isPending) {
    return (
      <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono">
        <div className="flex items-start gap-3">
          <span className="material-symbols-outlined text-amber-700 text-[22px] shrink-0">hourglass_top</span>
          <div className="flex flex-col">
            <span className="font-bold text-amber-950 uppercase tracking-wider">
              Registration Clearance Pending Administrative Review
            </span>
            <span className="text-[11px] text-amber-800 leading-relaxed mt-0.5">
              Your institutional researcher account ({user.email}) is awaiting approval by NCPOR Administration. Tier 2–4 restricted datasets will unlock automatically upon verification.
            </span>
          </div>
        </div>

        <Link
          href="/repository"
          className="px-3.5 py-2 rounded-xl bg-amber-200/60 hover:bg-amber-200 text-amber-950 font-bold text-xs shrink-0 transition-colors"
        >
          Explore Tier 1 Open Archives
        </Link>
      </div>
    );
  }

  // =========================================================================
  // CASE 4: LOCKED - APPROVED USER BUT HIGHER CLEARANCE TIER REQUIRED (e.g. TIER_1/2 trying TIER_3/4)
  // =========================================================================
  return (
    <div className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono">
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-700 flex items-center justify-center shrink-0 mt-0.5">
          <span className="material-symbols-outlined text-[18px]">shield_lock</span>
        </div>
        <div className="flex flex-col">
          <span className="font-bold text-purple-950 uppercase tracking-wider text-[11px]">
            Elevated Clearance Required ({requiredTier})
          </span>
          <span className="text-secondary text-[11px] leading-relaxed mt-0.5">
            Your current credential tier (<strong className="text-on-surface">{user.clearanceTier}</strong>) does not grant access to this restricted package. Requires approved {requiredTier} Principal Investigator status.
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <Link
          href="/register"
          className="px-4 py-2 rounded-xl bg-primary hover:bg-primary/95 text-on-primary font-bold text-xs shadow-xs transition-all flex items-center gap-1.5"
        >
          <span className="material-symbols-outlined text-[16px]">verified</span>
          <span>Request {requiredTier} Clearance</span>
        </Link>
      </div>
    </div>
  );
}
