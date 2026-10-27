'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export function RegisterClient() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [submittedData, setSubmittedData] = useState<{
    userId: string;
    email: string;
    name: string;
    requestedTier: string;
  } | null>(null);

  // Form State across 4 Steps
  const [formData, setFormData] = useState({
    // Step 1: Researcher Identity & Academic Affiliation
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    institution: '',
    department: '',
    designation: 'Research Scientist',
    orcidId: '',

    // Step 2: Project Grant & Funding
    projectTitle: '',
    moesGrantRef: '',
    fundingAgency: 'Ministry of Earth Sciences (MoES) / NCPOR',

    // Step 3: Clearance Tier & Justification
    requestedTier: 'TIER_2',
    justification: '',
    dataDomains: ['Cryospheric Strata', 'Atmospheric NetCDF'],

    // Step 4: Document Upload
    documentName: 'Institutional_Endorsement_Letter.pdf',
    documentSizeMb: 2.4,
    documentFormat: 'PDF',
    documentUploaded: true,
  });

  const updateField = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrorMessage(null);
  };

  const validateStep = (step: number): boolean => {
    setErrorMessage(null);
    if (step === 1) {
      if (!formData.name.trim()) {
        setErrorMessage('Full Name & Academic Title are required.');
        return false;
      }
      if (!formData.email.trim() || !formData.email.includes('@')) {
        setErrorMessage('A valid institutional email address is required.');
        return false;
      }
      if (!formData.password || formData.password.length < 8) {
        setErrorMessage('Password must be at least 8 characters long.');
        return false;
      }
      if (formData.password !== formData.confirmPassword) {
        setErrorMessage('Passwords do not match.');
        return false;
      }
      if (!formData.institution.trim()) {
        setErrorMessage('Institutional affiliation is required.');
        return false;
      }
      if (!formData.orcidId.trim() || formData.orcidId.trim().length < 10) {
        setErrorMessage('Valid ORCID identifier (e.g. 0000-0002-1825-0097) is required.');
        return false;
      }
    }

    if (step === 2) {
      if (!formData.projectTitle.trim()) {
        setErrorMessage('Active Project Title or Research Charter is required.');
        return false;
      }
      if (!formData.moesGrantRef.trim()) {
        setErrorMessage('Project Grant / Expedition Proposal Reference is required.');
        return false;
      }
    }

    if (step === 3) {
      if (!formData.justification.trim() || formData.justification.trim().length < 20) {
        setErrorMessage('Please provide a scientific justification statement (at least 20 characters).');
        return false;
      }
    }

    return true;
  };

  const handleNextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(4, prev + 1));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrevStep = () => {
    setErrorMessage(null);
    setCurrentStep((prev) => Math.max(1, prev - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) {
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(data.error || 'Failed to submit registration application.');
        setIsSubmitting(false);
        return;
      }

      setSubmittedData({
        userId: data.userId,
        email: formData.email,
        name: formData.name,
        requestedTier: formData.requestedTier,
      });
      setIsSubmitted(true);
    } catch (err: any) {
      setErrorMessage(err.message || 'Network error occurred during registration.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // SUCCESS BANNER AFTER SUBMISSION
  if (isSubmitted && submittedData) {
    return (
      <div className="w-full max-w-[900px] mx-auto py-12 px-4 sm:px-6">
        <div className="bg-surface-container-lowest p-8 sm:p-12 rounded-3xl border border-outline-variant/30 shadow-lg flex flex-col items-center text-center gap-6">
          <div className="w-16 h-16 rounded-full bg-amber-500/10 text-amber-600 flex items-center justify-center">
            <span className="material-symbols-outlined text-[36px]">hourglass_top</span>
          </div>

          <div className="flex flex-col gap-2 max-w-xl">
            <span className="font-mono text-xs uppercase tracking-widest text-primary font-bold">
              Institutional Credential Application Submitted
            </span>
            <h2 className="font-headline-lg text-2xl sm:text-3xl font-serif font-bold text-on-surface">
              Account Created • Pending Clearance Review
            </h2>
            <p className="font-body-md text-sm sm:text-base text-on-surface-variant leading-relaxed mt-1">
              Thank you, <strong className="text-on-surface">{submittedData.name}</strong>. Your researcher account has been registered with initial <strong>Tier 1 (Public)</strong> access. Your application for <strong className="text-primary">{submittedData.requestedTier}</strong> clearance is currently set to <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-bold font-mono text-xs uppercase">PENDING</span>.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200/60 max-w-lg text-left text-xs font-mono text-amber-900 space-y-2">
            <div className="flex items-center gap-2 font-bold text-amber-950">
              <span className="material-symbols-outlined text-[18px]">lock</span>
              <span>Access Control Restrictions Active</span>
            </div>
            <p className="leading-relaxed">
              In accordance with Antarctic Treaty Article III protocols and NCPOR security policy, Tier 2–4 restricted datasets, raw 1-second telemetry, and ice core physical aliquots will remain locked until your grant credentials are authenticated by an NCPOR Curator or Administrator.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              href="/login"
              className="px-6 py-2.5 rounded-xl bg-primary hover:bg-primary/95 text-on-primary font-label-md font-bold text-sm shadow-sm transition-all flex items-center gap-2"
            >
              <span>Sign In to Your Account</span>
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </Link>
            <Link
              href="/repository"
              className="px-6 py-2.5 rounded-xl bg-surface-container text-on-surface font-label-md font-semibold text-sm hover:bg-surface-container-high transition-colors"
            >
              Browse Open Tier 1 Archive
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      {/* Top Breadcrumb & Archival Identifier Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8 bg-surface-container-low px-5 py-3 rounded-xl shadow-xs border border-outline-variant/30 text-xs font-mono">
        <div className="flex items-center gap-2 text-on-surface-variant flex-wrap">
          <span className="material-symbols-outlined text-primary text-base">verified_user</span>
          <span className="text-on-surface font-semibold">NCPOR Credentialing Node</span>
          <span className="text-outline-variant">/</span>
          <span className="text-secondary">REG-PROT-2025.08A</span>
          <span className="text-outline-variant">/</span>
          <span className="text-primary font-bold">Researcher Clearance Onboarding</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-surface-container-highest text-on-surface rounded-md font-bold uppercase tracking-wider text-[11px]">
            <span className="w-2 h-2 rounded-full bg-tertiary animate-pulse" />
            ICSAC Protocol Rev. 4.2
          </span>
          <span className="hidden sm:inline-flex items-center gap-1 text-secondary">
            <span className="material-symbols-outlined text-sm">lock</span>
            256-Bit HSM Key Enrollment
          </span>
        </div>
      </div>

      {/* Main Asymmetric Dual-Panel Structure */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* ================= LEFT / SIDE PANEL (Clearance Framework & Hero) ================= */}
        <aside className="lg:col-span-5 flex flex-col gap-6">
          {/* Visual Hero Photo Card */}
          <div className="relative rounded-2xl overflow-hidden bg-[#081d30] shadow-md text-white border border-outline-variant/30">
            <div className="h-64 sm:h-72 w-full bg-gradient-to-br from-[#081d30] via-[#004256] to-[#006783] relative flex items-center justify-center p-6 text-center">
              <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#72d2fa_1px,transparent_1px)] [background-size:16px_16px]" />
              <div className="relative z-10 flex flex-col items-center gap-3">
                <span className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-tertiary-fixed">
                  <span className="material-symbols-outlined text-[28px]">ac_unit</span>
                </span>
                <span className="px-2.5 py-0.5 rounded text-[10px] font-mono uppercase tracking-widest bg-primary text-white font-bold">
                  MoES • NCPOR Registry
                </span>
                <h1 className="font-headline-md text-xl sm:text-2xl font-bold font-serif text-white leading-tight">
                  Join the Global Polar Science Community
                </h1>
                <p className="text-xs text-white/80 max-w-sm leading-relaxed">
                  Authenticate passage into deep ice-core stratigraphy, synchronized benthic sensor networks, and polar satellite observational streams across Maitri, Bharati, and Himadri stations.
                </p>
              </div>
            </div>
          </div>

          {/* Clearance Tier Taxonomy Reference */}
          <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/30 shadow-xs flex flex-col gap-4">
            <div className="flex items-center justify-between pb-2 border-b border-outline-variant/20">
              <span className="font-mono text-xs uppercase tracking-widest text-primary font-bold">
                Clearance Tier Governance
              </span>
              <span className="text-[10px] font-mono text-secondary">SCAR Principles (Demo)</span>
            </div>

            <div className="space-y-3 text-xs">
              {/* Tier 1 */}
              <div className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/20">
                <div className="flex items-center justify-between font-bold text-on-surface mb-0.5">
                  <span>Tier 1 • Open Public Access</span>
                  <span className="px-2 py-0.5 rounded text-[10px] bg-surface-container-high text-secondary">Instant</span>
                </div>
                <p className="text-secondary text-[11px] leading-relaxed">
                  Open educational datasets, polar bulletins, station descriptions, and published paleoclimate summaries.
                </p>
              </div>

              {/* Tier 2 */}
              <div className="p-3 rounded-xl bg-secondary-container/30 border border-secondary/20">
                <div className="flex items-center justify-between font-bold text-on-secondary-fixed mb-0.5">
                  <span>Tier 2 • Academic & Research</span>
                  <span className="px-2 py-0.5 rounded text-[10px] bg-secondary-container text-on-secondary-fixed font-mono">Domain Checked (Demo)</span>
                </div>
                <p className="text-secondary text-[11px] leading-relaxed">
                  Level-2 NetCDF matrices, calibrated AWS telemetry timeseries, and continuous flow analysis (CFA) isotopes.
                </p>
              </div>

              {/* Tier 3 */}
              <div className="p-3 rounded-xl bg-primary/5 border border-primary/20">
                <div className="flex items-center justify-between font-bold text-primary mb-0.5">
                  <span>Tier 3 • Principal Investigator (PI)</span>
                  <span className="px-2 py-0.5 rounded text-[10px] bg-primary text-on-primary font-mono">ORCID + MoES</span>
                </div>
                <p className="text-secondary text-[11px] leading-relaxed">
                  Raw 1-second sensor streams, high-resolution GIS shapefiles, and drone-based multispectral LIDAR rasters.
                </p>
              </div>

              {/* Tier 4 */}
              <div className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/20">
                <div className="flex items-center justify-between font-bold text-on-surface mb-0.5">
                  <span>Tier 4 • Physical Specimen Aliquots</span>
                  <span className="px-2 py-0.5 rounded text-[10px] bg-tertiary-container text-on-tertiary-container font-mono">ICSAC Board</span>
                </div>
                <p className="text-secondary text-[11px] leading-relaxed">
                  Destructive & non-destructive sub-sampling of ice cores (-20.4°C Vault) and benthic sediments in Goa.
                </p>
              </div>
            </div>

            {/* Antarctic Treaty Article Quote */}
            <div className="p-3.5 rounded-xl bg-surface-container text-on-surface-variant text-[11px] flex items-start gap-2.5 font-mono">
              <span className="material-symbols-outlined text-primary text-[18px] shrink-0">policy</span>
              <span>
                <strong>Antarctic Treaty (1959, Art. III §1.c):</strong> Scientific observations and results from Antarctica shall be freely exchanged and made openly available.
              </span>
            </div>
          </div>
        </aside>

        {/* ================= RIGHT PANEL (Multi-Step Form) ================= */}
        <section className="lg:col-span-7 flex flex-col gap-6">
          {/* Stepper Progress Bar */}
          <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/30 shadow-xs">
            <div className="grid grid-cols-4 gap-2 relative">
              {/* Step 1 */}
              <div
                onClick={() => currentStep > 1 && setCurrentStep(1)}
                className={`flex flex-col items-center text-center cursor-pointer ${
                  currentStep >= 1 ? 'text-primary' : 'text-secondary'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center font-mono text-xs font-bold transition-all ${
                    currentStep > 1
                      ? 'bg-tertiary text-on-tertiary'
                      : currentStep === 1
                      ? 'bg-primary text-on-primary ring-4 ring-primary/20'
                      : 'bg-surface-container-high text-secondary'
                  }`}
                >
                  {currentStep > 1 ? <span className="material-symbols-outlined text-[16px]">check</span> : '1'}
                </div>
                <span className="font-mono text-[11px] font-bold mt-2">Identity</span>
                <span className="text-[10px] text-secondary hidden sm:inline">Affiliation</span>
              </div>

              {/* Step 2 */}
              <div
                onClick={() => currentStep > 2 && setCurrentStep(2)}
                className={`flex flex-col items-center text-center cursor-pointer ${
                  currentStep >= 2 ? 'text-primary' : 'text-secondary'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center font-mono text-xs font-bold transition-all ${
                    currentStep > 2
                      ? 'bg-tertiary text-on-tertiary'
                      : currentStep === 2
                      ? 'bg-primary text-on-primary ring-4 ring-primary/20'
                      : 'bg-surface-container-high text-secondary'
                  }`}
                >
                  {currentStep > 2 ? <span className="material-symbols-outlined text-[16px]">check</span> : '2'}
                </div>
                <span className="font-mono text-[11px] font-bold mt-2">Grant Info</span>
                <span className="text-[10px] text-secondary hidden sm:inline">Project Scope</span>
              </div>

              {/* Step 3 */}
              <div
                onClick={() => currentStep > 3 && setCurrentStep(3)}
                className={`flex flex-col items-center text-center cursor-pointer ${
                  currentStep >= 3 ? 'text-primary' : 'text-secondary'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center font-mono text-xs font-bold transition-all ${
                    currentStep > 3
                      ? 'bg-tertiary text-on-tertiary'
                      : currentStep === 3
                      ? 'bg-primary text-on-primary ring-4 ring-primary/20'
                      : 'bg-surface-container-high text-secondary'
                  }`}
                >
                  {currentStep > 3 ? <span className="material-symbols-outlined text-[16px]">check</span> : '3'}
                </div>
                <span className="font-mono text-[11px] font-bold mt-2">Clearance</span>
                <span className="text-[10px] text-secondary hidden sm:inline">Tier Request</span>
              </div>

              {/* Step 4 */}
              <div
                className={`flex flex-col items-center text-center ${
                  currentStep >= 4 ? 'text-primary' : 'text-secondary'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center font-mono text-xs font-bold transition-all ${
                    currentStep === 4
                      ? 'bg-primary text-on-primary ring-4 ring-primary/20'
                      : 'bg-surface-container-high text-secondary'
                  }`}
                >
                  4
                </div>
                <span className="font-mono text-[11px] font-bold mt-2">Endorsement</span>
                <span className="text-[10px] text-secondary hidden sm:inline">Upload &amp; Review</span>
              </div>
            </div>
          </div>

          {/* Form Card Container */}
          <div className="bg-surface-container-lowest p-6 sm:p-8 rounded-2xl border border-outline-variant/30 shadow-xs flex flex-col gap-6">
            <div className="flex flex-col gap-1 pb-3 border-b border-outline-variant/20">
              <span className="text-[10px] font-mono uppercase tracking-widest text-primary font-bold">
                Credential Registry • Form NCPOR-CR-02
              </span>
              <h2 className="font-headline-md text-xl sm:text-2xl font-bold font-serif text-on-surface">
                {currentStep === 1 && 'Step 1: Personal Details & Identity'}
                {currentStep === 2 && 'Step 2: Project Grant & Expedition Charter'}
                {currentStep === 3 && 'Step 3: Clearance Tier & Scientific Justification'}
                {currentStep === 4 && 'Step 4: Institutional Endorsement & Review'}
              </h2>
              <p className="text-xs text-secondary">
                {currentStep === 1 && 'Enter your full academic name, institutional email, and verified ORCID.'}
                {currentStep === 2 && 'Provide the grant reference ID or sanctioned expedition proposal.'}
                {currentStep === 3 && 'Specify the access tier required for your scientific research scope.'}
                {currentStep === 4 && 'Attach your institutional endorsement letter and submit for review.'}
              </p>
            </div>

            {/* Error Message Alert */}
            {errorMessage && (
              <div className="p-4 rounded-xl bg-error-container/40 border border-error/30 text-on-error-container text-xs flex items-center gap-2.5 animate-in fade-in">
                <span className="material-symbols-outlined text-[18px] text-error shrink-0">error</span>
                <span className="font-medium">{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
              {/* ================= STEP 1: PERSONAL DETAILS ================= */}
              {currentStep === 1 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Full Name */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-mono font-bold text-on-surface">
                        Full Name &amp; Academic Title <span className="text-error">*</span>
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Dr. Elena V. Rostova"
                        value={formData.name}
                        onChange={(e) => updateField('name', e.target.value)}
                        className="w-full bg-surface-container-low text-on-surface rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40 border border-outline-variant/30"
                      />
                    </div>

                    {/* Email */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-mono font-bold text-on-surface">
                        Institutional Email Address <span className="text-error">*</span>
                      </label>
                      <input
                        type="email"
                        placeholder="e.g. elena.rostova@awi.de"
                        value={formData.email}
                        onChange={(e) => updateField('email', e.target.value)}
                        className="w-full bg-surface-container-low text-on-surface rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40 border border-outline-variant/30"
                      />
                    </div>

                    {/* Password */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-mono font-bold text-on-surface">
                        Account Password (min 8 chars) <span className="text-error">*</span>
                      </label>
                      <input
                        type="password"
                        placeholder="••••••••"
                        value={formData.password}
                        onChange={(e) => updateField('password', e.target.value)}
                        className="w-full bg-surface-container-low text-on-surface rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40 border border-outline-variant/30"
                      />
                    </div>

                    {/* Confirm Password */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-mono font-bold text-on-surface">
                        Confirm Password <span className="text-error">*</span>
                      </label>
                      <input
                        type="password"
                        placeholder="••••••••"
                        value={formData.confirmPassword}
                        onChange={(e) => updateField('confirmPassword', e.target.value)}
                        className="w-full bg-surface-container-low text-on-surface rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40 border border-outline-variant/30"
                      />
                    </div>

                    {/* Institutional Affiliation */}
                    <div className="sm:col-span-2 flex flex-col gap-1.5">
                      <label className="text-xs font-mono font-bold text-on-surface">
                        Institutional Affiliation &amp; University / Institute <span className="text-error">*</span>
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Alfred Wegener Institute, Helmholtz Centre for Polar and Marine Research"
                        value={formData.institution}
                        onChange={(e) => updateField('institution', e.target.value)}
                        className="w-full bg-surface-container-low text-on-surface rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40 border border-outline-variant/30"
                      />
                    </div>

                    {/* Department */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-mono font-bold text-on-surface">
                        Research Department / Division
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Glaciology &amp; Paleoclimatology"
                        value={formData.department}
                        onChange={(e) => updateField('department', e.target.value)}
                        className="w-full bg-surface-container-low text-on-surface rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40 border border-outline-variant/30"
                      />
                    </div>

                    {/* ORCID iD */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-mono font-bold text-on-surface flex items-center justify-between">
                        <span>ORCID iD <span className="text-error">*</span></span>
                        <span className="text-[10px] text-tertiary font-bold">Standard Format</span>
                      </label>
                      <input
                        type="text"
                        placeholder="0000-0002-1825-0097"
                        value={formData.orcidId}
                        onChange={(e) => updateField('orcidId', e.target.value)}
                        className="w-full bg-surface-container-low text-on-surface rounded-xl px-3.5 py-2.5 text-xs font-mono font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40 border border-outline-variant/30"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* ================= STEP 2: PROJECT & GRANT ================= */}
              {currentStep === 2 && (
                <div className="space-y-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-mono font-bold text-on-surface">
                      Active Research Project Title <span className="text-error">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. High-Resolution Paleoclimate Reconstruction from Central Dronning Maud Land Ice Cores"
                      value={formData.projectTitle}
                      onChange={(e) => updateField('projectTitle', e.target.value)}
                      className="w-full bg-surface-container-low text-on-surface rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40 border border-outline-variant/30"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-mono font-bold text-on-surface">
                        MoES / Expedition Grant Reference ID <span className="text-error">*</span>
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. EXP-44-ISEA-PROP-7842"
                        value={formData.moesGrantRef}
                        onChange={(e) => updateField('moesGrantRef', e.target.value)}
                        className="w-full bg-surface-container-low text-on-surface rounded-xl px-3.5 py-2.5 text-xs font-mono font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40 border border-outline-variant/30"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-mono font-bold text-on-surface">
                        Funding Agency / Endorsing Body
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Ministry of Earth Sciences (MoES) / NCPOR"
                        value={formData.fundingAgency}
                        onChange={(e) => updateField('fundingAgency', e.target.value)}
                        className="w-full bg-surface-container-low text-on-surface rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40 border border-outline-variant/30"
                      />
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/30 flex items-start gap-3">
                    <span className="material-symbols-outlined text-primary text-[20px] shrink-0 mt-0.5">info</span>
                    <div className="text-xs leading-relaxed text-secondary">
                      Grant references linked to active Indian Antarctic Expeditions (ISEA), Arctic Expeditions (IndARC), or Southern Ocean Expeditions (SOE) receive expedited verification.
                    </div>
                  </div>
                </div>
              )}

              {/* ================= STEP 3: CLEARANCE TIER ================= */}
              {currentStep === 3 && (
                <div className="space-y-5">
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-mono font-bold text-on-surface">
                      Requested Clearance Tier <span className="text-error">*</span>
                    </label>
                    <span className="text-xs text-secondary">
                      Select the clearance tier required for your scientific investigation:
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-1">
                      {/* Tier 2 */}
                      <label
                        onClick={() => updateField('requestedTier', 'TIER_2')}
                        className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col gap-2 ${
                          formData.requestedTier === 'TIER_2'
                            ? 'border-primary bg-primary/5 shadow-xs'
                            : 'border-outline-variant/30 bg-surface-container-low hover:border-outline-variant/60'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-on-surface">Tier 2: Academic &amp; Research</span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-secondary-container text-on-secondary-fixed font-bold">Recommended</span>
                        </div>
                        <p className="text-[11px] text-secondary leading-tight">
                          NetCDF arrays, calibrated AWS meteorological time series, and continuous flow analysis (CFA) isotopes.
                        </p>
                      </label>

                      {/* Tier 3 */}
                      <label
                        onClick={() => updateField('requestedTier', 'TIER_3')}
                        className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col gap-2 ${
                          formData.requestedTier === 'TIER_3'
                            ? 'border-primary bg-primary/5 shadow-xs'
                            : 'border-outline-variant/30 bg-surface-container-low hover:border-outline-variant/60'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-on-surface">Tier 3: Principal Investigator</span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-primary text-on-primary font-bold">PI Access</span>
                        </div>
                        <p className="text-[11px] text-secondary leading-tight">
                          Raw 1-second instrumentation sensor streams, high-resolution GIS boundary shapefiles, and LIDAR rasters.
                        </p>
                      </label>

                      {/* Tier 4 */}
                      <label
                        onClick={() => updateField('requestedTier', 'TIER_4')}
                        className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col gap-2 ${
                          formData.requestedTier === 'TIER_4'
                            ? 'border-primary bg-primary/5 shadow-xs'
                            : 'border-outline-variant/30 bg-surface-container-low hover:border-outline-variant/60'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-on-surface">Tier 4: Specimen Aliquots</span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-tertiary-container text-on-tertiary-container font-bold">ICSAC Board</span>
                        </div>
                        <p className="text-[11px] text-secondary leading-tight">
                          Destructive and non-destructive ice core aliquot sub-sampling from the -20.4°C Goa national vault.
                        </p>
                      </label>

                      {/* Tier 1 */}
                      <label
                        onClick={() => updateField('requestedTier', 'TIER_1')}
                        className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col gap-2 ${
                          formData.requestedTier === 'TIER_1'
                            ? 'border-primary bg-primary/5 shadow-xs'
                            : 'border-outline-variant/30 bg-surface-container-low hover:border-outline-variant/60'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-on-surface">Tier 1: Open Public Access</span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-surface-container-high text-secondary">Public</span>
                        </div>
                        <p className="text-[11px] text-secondary leading-tight">
                          Open publications, bulletins, educational modules, and open metadata monographs.
                        </p>
                      </label>
                    </div>
                  </div>

                  {/* Justification Statement */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-mono font-bold text-on-surface">
                      Scientific Justification Statement <span className="text-error">*</span>
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Outline your research methodology, expected analytical outputs, and specific polar parameters required..."
                      value={formData.justification}
                      onChange={(e) => updateField('justification', e.target.value)}
                      className="w-full bg-surface-container-low text-on-surface rounded-xl p-3 text-xs focus:outline-none focus:ring-2 focus:ring-primary/40 border border-outline-variant/30 leading-relaxed"
                    />
                  </div>
                </div>
              )}

              {/* ================= STEP 4: DOCUMENT UPLOAD & REVIEW ================= */}
              {currentStep === 4 && (
                <div className="space-y-5">
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-mono font-bold text-on-surface">
                      Institutional Endorsement Document <span className="text-error">*</span>
                    </label>
                    <span className="text-xs text-secondary">
                      Upload signed authorization from your Dean, Director, or MoES Project Coordinator (PDF / DOCX):
                    </span>

                    {/* Simulated / Real File Attachment Box */}
                    <div className="p-5 rounded-2xl border-2 border-dashed border-primary/40 bg-primary/5 flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center shrink-0">
                          <span className="material-symbols-outlined text-[20px]">description</span>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-on-surface font-mono">
                            {formData.documentName}
                          </span>
                          <span className="text-[11px] text-secondary">
                            {formData.documentSizeMb} MB • Signed Institutional Endorsement Letter
                          </span>
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-lg bg-tertiary-container/30 text-tertiary font-mono text-[11px] font-bold flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">check_circle</span>
                        Attached &amp; Sealed
                      </span>
                    </div>
                  </div>

                  {/* Pre-Submission Summary Audit */}
                  <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/30 space-y-2 text-xs font-mono">
                    <div className="font-bold text-on-surface uppercase tracking-wider text-[11px] pb-1 border-b border-outline-variant/20">
                      Application Summary &amp; Provisional Clearance State
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-secondary pt-1">
                      <div>Applicant: <strong className="text-on-surface">{formData.name}</strong></div>
                      <div>Email: <strong className="text-on-surface">{formData.email}</strong></div>
                      <div>Affiliation: <strong className="text-on-surface">{formData.institution}</strong></div>
                      <div>ORCID: <strong className="text-on-surface">{formData.orcidId}</strong></div>
                      <div>Requested Tier: <strong className="text-primary">{formData.requestedTier}</strong></div>
                      <div>Provisional Status: <strong className="text-amber-800">PENDING APPROVAL</strong></div>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
                    <span className="material-symbols-outlined text-amber-700 text-[18px] shrink-0 mt-0.5">policy</span>
                    <span className="leading-relaxed">
                      By submitting this application, you agree that data usage will align with the open-exchange spirit of Antarctic Treaty Article III (1959) and demo portal guidelines.
                    </span>
                  </div>
                </div>
              )}

              {/* Navigation Controls */}
              <div className="flex items-center justify-between pt-4 border-t border-outline-variant/20">
                {currentStep > 1 ? (
                  <button
                    type="button"
                    onClick={handlePrevStep}
                    className="px-5 py-2.5 rounded-xl bg-surface-container text-on-surface font-label-md font-semibold text-xs hover:bg-surface-container-high transition-colors flex items-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                    <span>Previous Step</span>
                  </button>
                ) : (
                  <Link
                    href="/login"
                    className="text-xs text-primary font-mono font-semibold hover:underline flex items-center gap-1"
                  >
                    <span>Already registered? Sign In</span>
                  </Link>
                )}

                {currentStep < 4 ? (
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="px-6 py-2.5 rounded-xl bg-primary hover:bg-primary/95 text-on-primary font-label-md font-bold text-xs shadow-sm transition-all flex items-center gap-1.5 ml-auto"
                  >
                    <span>Continue to Step {currentStep + 1}</span>
                    <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-6 py-2.5 rounded-xl bg-primary hover:bg-primary/95 disabled:opacity-50 text-on-primary font-label-md font-bold text-xs shadow-sm transition-all flex items-center gap-2 ml-auto"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Submitting Application...</span>
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-[16px]">how_to_reg</span>
                        <span>Submit Credential Application</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
