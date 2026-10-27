'use client';

import React, { useState, Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { signIn } from 'next-auth/react';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/repository';

  const [email, setEmail] = useState('admin@antherxh.demo');
  const [password, setPassword] = useState('Password123!');
  const [selectedRole, setSelectedRole] = useState<'admin' | 'pi' | 'curator' | 'educator' | 'public'>('admin');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const demoAccounts = [
    {
      id: 'admin',
      label: 'Admin',
      email: 'admin@antherxh.demo',
      tier: 'Tier 4 Administrator',
      desc: 'Full clearance: approve metadata, review datasets, publish media, and manage batches.',
    },
    {
      id: 'curator',
      label: 'Curator',
      email: 'curator@antherxh.demo',
      tier: 'Tier 4 Clearance',
      desc: 'Manage cryo-vault core inventories, metadata approvals, and ICSAC reviews.',
    },
    {
      id: 'pi',
      label: 'PI / Researcher',
      email: 'researcher@antherxh.demo',
      tier: 'Tier 3 Clearance',
      desc: 'Access in-situ sensor streams, continuous spectroscopy, and sample aliquots.',
    },
    {
      id: 'educator',
      label: 'Educator',
      email: 'educator@antherxh.demo',
      tier: 'Tier 1 Clearance',
      desc: 'Access interactive cryosphere curriculum, lesson plans, and media dispatches.',
    },
    {
      id: 'public',
      label: 'Public / Media',
      email: 'citizen@antherxh.demo',
      tier: 'Tier 1 Clearance',
      desc: 'Explore open polar datasets, field expedition photography, and satellite logs.',
    },
  ];

  const handleSelectRole = (acc: typeof demoAccounts[0]) => {
    setSelectedRole(acc.id as any);
    setEmail(acc.email);
    setPassword('Password123!');
    setErrorMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const res = await signIn('credentials', {
        email: email.trim(),
        password,
        redirect: false,
        callbackUrl,
      });

      if (!res || res.error) {
        setErrorMessage(
          res?.error === 'CredentialsSignin'
            ? 'Invalid institutional credentials. Please verify your email and password.'
            : 'Authentication service temporarily unavailable. Reconnecting through polar relay...'
        );
        setIsLoading(false);
      } else {
        setSuccessMessage('Credentials authenticated. Initializing cryptographic session...');
        window.location.href = callbackUrl;
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Authentication error. Please try again.');
      setIsLoading(false);
    }
  };

  const activeAccount = demoAccounts.find((a) => a.id === selectedRole) || demoAccounts[0];

  return (
    <div className="w-full min-h-screen bg-background font-body-md text-on-surface flex flex-col justify-between">
      {/* Top Polar Telemetry Strip */}
      <header className="w-full bg-[#081d30] text-primary-fixed border-b border-primary-fixed/15 py-1.5 px-margin-mobile md:px-margin-tablet lg:px-margin">
        <div className="max-w-[1520px] mx-auto flex flex-wrap items-center justify-between gap-y-1 text-[11px] font-data-tabular">
          <div className="flex items-center gap-3 overflow-x-auto whitespace-nowrap">
            <span className="inline-flex items-center gap-1.5 font-label-sm uppercase tracking-wider text-tertiary-fixed font-semibold">
              <span className="w-2 h-2 rounded-full bg-tertiary-container animate-ping" />
              AUTH TELEMETRY GATEWAY
            </span>
            <span className="text-primary-fixed/30">•</span>
            <span className="text-surface-variant font-mono">BHARATI: -28.4°C</span>
            <span className="text-primary-fixed/30">•</span>
            <span className="text-surface-variant font-mono">MAITRI: -19.1°C</span>
            <span className="text-primary-fixed/30">•</span>
            <span className="text-surface-variant font-mono">HIMADRI: -4.2°C</span>
          </div>
          <div className="flex items-center gap-3 text-label-sm">
            <span className="px-2 py-0.5 rounded bg-primary/20 text-primary-fixed text-[10px] uppercase font-bold">
              Designed for NIC/MeitY Architecture (Demo)
            </span>
            <span className="text-secondary-fixed-dim hidden sm:inline text-[11px]">
              Antarctic Treaty Art. III Principles (Demo)
            </span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-[1520px] mx-auto w-full px-margin-mobile md:px-margin-tablet lg:px-margin py-8 md:py-12 flex items-center justify-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* ========================================================= */}
          {/* LEFT CONTEXT PANEL (7 cols)                               */}
          {/* ========================================================= */}
          <div className="lg:col-span-7 flex flex-col justify-between relative rounded-2xl overflow-hidden shadow-2xl bg-[#081d30] text-on-primary min-h-[580px] lg:min-h-[720px] p-6 md:p-10">
            {/* Background Glacial Image */}
            <div className="absolute inset-0 z-0">
              <Image
                src="/images/glaciologist-fieldwork.jpg"
                alt="Glaciologists analyzing deep ice core stratigraphy at sub-zero polar research station"
                fill
                className="object-cover object-center transform scale-105 duration-1000 ease-out opacity-60"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#081d30] via-[#081d30]/75 to-[#081d30]/40 mix-blend-multiply" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#081d30]/90 via-transparent to-transparent" />
            </div>

            {/* Top Telemetry Overlay */}
            <div className="relative z-10 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-white/10 backdrop-blur-md border border-white/15">
                  <span className="w-2 h-2 rounded-full bg-tertiary-container animate-pulse" />
                  <span className="font-label-sm text-[11px] uppercase tracking-widest text-primary-fixed font-semibold">
                    Cryo-Vault Node #09
                  </span>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#081d30]/80 backdrop-blur-sm border border-primary-fixed/20 text-xs font-mono text-primary-fixed">
                  <span className="material-symbols-outlined text-[14px]">satellite_alt</span>
                  <span>INMARSAT LINK: 184.2 kbps [STABLE]</span>
                </div>
              </div>

              {/* Station HUD Specs */}
              <div className="bg-white/10 backdrop-blur-md rounded-xl p-3.5 border border-white/15 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-data-tabular">
                <div>
                  <span className="text-[10px] text-white/60 uppercase block">Station Specimen Room</span>
                  <strong className="text-white text-sm">Bharati Lab 02</strong>
                </div>
                <div>
                  <span className="text-[10px] text-white/60 uppercase block">Ambient Temperature</span>
                  <strong className="text-tertiary-fixed text-sm">-28.4°C</strong>
                </div>
                <div>
                  <span className="text-[10px] text-white/60 uppercase block">Ice Cores Cataloged</span>
                  <strong className="text-primary-fixed text-sm">14,219 Cores</strong>
                </div>
                <div>
                  <span className="text-[10px] text-white/60 uppercase block">Borehole Stratum</span>
                  <strong className="text-white text-sm">3,260.4m EDC-IV</strong>
                </div>
              </div>
            </div>

            {/* Core Archival Editorial Claim */}
            <div className="relative z-10 my-auto py-8">
              <div className="max-w-xl">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#004d63] text-primary-fixed font-label-sm text-[11px] uppercase tracking-wider mb-4 border border-primary-fixed/30">
                  <span className="material-symbols-outlined text-[14px]">science</span>
                  <span>Cryo-Repository Prototype Registry</span>
                </div>
                <h1 className="font-headline-lg text-3xl md:text-4xl text-white font-serif leading-tight">
                  Preserving 800,000 Years of Atmospheric Memory.
                </h1>
                <p className="font-body-md text-white/80 mt-3 leading-relaxed text-sm md:text-base">
                  Authorized access point for high-resolution polar spectroscopy, continuous flow melting analysis, and treaty-governed physical sample aliquot registries across Bharati, Maitri, and Himadri stations.
                </p>
              </div>
            </div>

            {/* Compliance Footer Shield */}
            <div className="relative z-10 bg-white/10 backdrop-blur-md rounded-xl p-3.5 border border-white/15 flex items-start gap-3 text-xs">
              <span className="material-symbols-outlined text-primary-fixed text-xl shrink-0 mt-0.5">shield</span>
              <div className="flex flex-col gap-0.5">
                <span className="font-semibold text-primary-fixed uppercase tracking-wider text-[11px]">
                  MoES Open Science &amp; SCAR Data Principles (Demo Prototype)
                </span>
                <span className="text-white/70 leading-snug">
                  Designed around Antarctic Treaty Article III §1(c) open exchange principles. Real-time telemetry cryptographic auditing active. Specimen requests exceeding Tier 3 require institutional DSC key pair.
                </span>
              </div>
            </div>
          </div>

          {/* ========================================================= */}
          {/* RIGHT AUTHENTICATION PANEL (5 cols)                       */}
          {/* ========================================================= */}
          <div className="lg:col-span-5 flex flex-col justify-between bg-surface-container-lowest rounded-2xl shadow-xl p-6 sm:p-8 md:p-10 border border-outline-variant/40">
            <div>
              {/* Header Breadcrumb & Status */}
              <div className="flex items-center justify-between pb-3 border-b border-outline-variant/30 text-xs">
                <div className="flex items-center gap-1.5 font-label-sm uppercase tracking-wider text-secondary">
                  <Link href="/" className="hover:text-primary transition-colors">
                    AntherXH Gateway
                  </Link>
                  <span>/</span>
                  <span className="text-primary font-bold">Institutional v4.2</span>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-tertiary bg-tertiary/10 px-2 py-0.5 rounded">
                  <span className="w-1.5 h-1.5 rounded-full bg-tertiary" />
                  FIPS 140-3
                </span>
              </div>

              {/* Page Title */}
              <div className="mt-4">
                <h2 className="font-headline-md text-2xl font-serif text-on-surface font-semibold">
                  Sign in to Researcher Portal
                </h2>
                <p className="font-body-sm text-secondary text-xs mt-1">
                  Access continuous flow isotope spectroscopy, Antarctic log archives, and specimen aliquots.
                </p>
              </div>

              {/* Role Switcher Tabs */}
              <div className="mt-5">
                <label className="block text-xs uppercase font-semibold text-secondary tracking-wider mb-2">
                  Select Institutional Role (Quick Demo Fill)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-1 p-1 bg-surface-container rounded-xl text-xs">
                  {demoAccounts.map((acc) => (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => handleSelectRole(acc)}
                      className={`px-2 py-1.5 rounded-lg font-semibold transition-all text-center ${
                        selectedRole === acc.id
                          ? 'bg-primary text-on-primary shadow-xs'
                          : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
                      }`}
                    >
                      {acc.label}
                    </button>
                  ))}
                </div>

                {/* Role Context Note */}
                <div className="mt-2.5 p-2.5 rounded-lg bg-surface-container-low border border-outline-variant/30 flex items-start gap-2 text-xs text-primary font-data-tabular">
                  <span className="material-symbols-outlined text-[16px] shrink-0 mt-0.5">info</span>
                  <div>
                    <strong className="block text-on-surface">{activeAccount.tier}</strong>
                    <span className="text-secondary">{activeAccount.desc}</span>
                  </div>
                </div>
              </div>

              {/* Error & Success Alerts */}
              {errorMessage && (
                <div className="mt-4 p-3 rounded-xl bg-error-container text-on-error-container text-xs flex items-start gap-2 border border-error/20">
                  <span className="material-symbols-outlined text-[18px] text-error shrink-0">error</span>
                  <div className="flex-1 font-medium">{errorMessage}</div>
                </div>
              )}

              {successMessage && (
                <div className="mt-4 p-3 rounded-xl bg-tertiary/15 text-tertiary text-xs flex items-start gap-2 border border-tertiary/30">
                  <span className="material-symbols-outlined text-[18px] shrink-0">check_circle</span>
                  <div className="flex-1 font-medium">{successMessage}</div>
                </div>
              )}

              {/* Sign-In Form */}
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-on-surface uppercase tracking-wider" htmlFor="email-input">
                      Institutional Email / NCPOR ID
                    </label>
                    <span className="text-[11px] text-secondary">Govt / Univ SSO</span>
                  </div>
                  <div className="relative flex items-center bg-surface-container-low rounded-xl px-3 py-2.5 border border-outline-variant/40 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all">
                    <span className="material-symbols-outlined text-outline text-[20px] mr-2">badge</span>
                    <input
                      id="email-input"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="researcher@antherxh.demo"
                      className="w-full bg-transparent border-0 font-body-md text-sm text-on-surface placeholder:text-outline focus:outline-none font-mono"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-on-surface uppercase tracking-wider" htmlFor="password-input">
                      Security Passphrase / Token
                    </label>
                    <span className="text-[11px] text-outline">DSC / Password</span>
                  </div>
                  <div className="relative flex items-center bg-surface-container-low rounded-xl px-3 py-2.5 border border-outline-variant/40 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all">
                    <span className="material-symbols-outlined text-outline text-[20px] mr-2">lock</span>
                    <input
                      id="password-input"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full bg-transparent border-0 font-body-md text-sm text-on-surface placeholder:text-outline focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-secondary pt-1">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      defaultChecked
                      className="rounded border-outline-variant text-primary focus:ring-primary/20"
                    />
                    <span>Remember encrypted session (30 days)</span>
                  </label>
                  <Link href="/help" className="text-primary hover:underline font-semibold">
                    Need Help?
                  </Link>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 px-4 rounded-xl bg-primary hover:bg-primary/95 text-on-primary font-label-md font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.99] disabled:opacity-60"
                >
                  {isLoading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Verifying Cryptographic Credentials...</span>
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-[18px]">vpn_key</span>
                      <span>Authenticate &amp; Access Archive</span>
                    </>
                  )}
                </button>

                <div className="text-center pt-2">
                  <Link
                    href="/register"
                    className="text-xs text-primary font-mono font-semibold hover:underline"
                  >
                    New Researcher? Apply for Institutional Clearance →
                  </Link>
                </div>
              </form>

              {/* National Single Sign-On Option */}
              <div className="mt-5 pt-4 border-t border-outline-variant/30 flex flex-col gap-2.5">
                <span className="text-[11px] uppercase tracking-wider text-outline text-center font-semibold">
                  Alternative Sovereign Authentication
                </span>
                <button
                  type="button"
                  onClick={() => handleSelectRole(demoAccounts[0])}
                  className="w-full py-2.5 px-3 rounded-xl bg-surface-container hover:bg-surface-container-high border border-outline-variant/40 text-on-surface font-label-sm text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px] text-[#006783]">account_balance</span>
                  <span>Parichay / Jan Parichay National SSO</span>
                </button>
              </div>

              {/* Demo Accounts Reference Table */}
              <div className="mt-5 p-3 rounded-xl bg-surface-container-low border border-outline-variant/30 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono text-outline uppercase font-semibold">
                  <span>Demo Institutional Accounts</span>
                  <span className="text-tertiary">PW: Password123!</span>
                </div>
                <div className="space-y-1.5 text-xs">
                  {demoAccounts.map((acc) => (
                    <div
                      key={acc.id}
                      onClick={() => handleSelectRole(acc)}
                      className="p-1.5 rounded-lg bg-surface-container-lowest/80 hover:bg-surface-container flex items-center justify-between cursor-pointer border border-outline-variant/20 transition-colors"
                    >
                      <div className="flex flex-col min-w-0">
                        <span className="font-semibold text-on-surface text-[11px] truncate">
                          {acc.label} ({acc.email})
                        </span>
                        <span className="text-[10px] text-secondary truncate">{acc.tier}</span>
                      </div>
                      <span className="text-[10px] text-primary font-mono font-semibold shrink-0">
                        Select →
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Disclaimer & Back Link */}
            <div className="mt-6 pt-4 border-t border-outline-variant/30 flex items-center justify-between text-xs text-secondary">
              <Link href="/" className="flex items-center gap-1 hover:text-primary transition-colors">
                <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                <span>Return to Public Portal</span>
              </Link>
              <span className="px-2 py-0.5 rounded bg-surface-container text-[10px] uppercase font-bold text-outline">
                Sample content for demonstration
              </span>
            </div>
          </div>
        </div>
      </main>

      {/* Portal Footer Mini */}
      <footer className="w-full bg-[#081d30] text-primary-fixed/70 border-t border-primary-fixed/15 text-center text-xs">
        <div className="max-w-[1520px] mx-auto py-3 px-margin-mobile md:px-margin-tablet lg:px-margin flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            © 2026 AntherXH Prototype — SIH 2026 Polar Knowledge Platform.
          </span>
          <span className="font-mono text-[11px] text-primary-fixed">
            Antarctic Treaty (1959) Art. III §1(c) Data Principles (Demo)
          </span>
        </div>
        <div className="w-full bg-[#040e17] border-t border-primary-fixed/20 py-2.5 px-4 text-center">
          <p className="max-w-4xl mx-auto font-mono text-[11px] text-primary-fixed/90 leading-relaxed font-medium">
            Prototype built for Smart India Hackathon 2026 (PS 26063). Not an official NCPOR or Ministry of Earth Sciences website. All data is sample or simulated content.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <span className="w-8 h-8 border-3 border-primary/20 border-t-primary rounded-full animate-spin" />
            <span className="font-label-md text-xs text-secondary font-mono">
              Loading Institutional Gateway...
            </span>
          </div>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
