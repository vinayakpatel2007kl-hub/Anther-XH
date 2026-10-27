'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';

interface AdminShellProps {
  children: React.ReactNode;
  user: {
    name?: string | null;
    email?: string | null;
    role?: string;
    clearanceTier?: string;
    designation?: string | null;
  };
}

export function AdminShell({ children, user }: AdminShellProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    {
      group: 'Operational Core',
      items: [
        { label: 'Dashboard', href: '/admin', icon: 'grid_view' },
        { label: 'Data Repositories', href: '/admin/resources', icon: 'database' },
        { label: 'Batch Ingestion', href: '/admin/ingest', icon: 'cloud_upload' },
        { label: 'AI Metadata Review', href: '/admin/review', icon: 'auto_awesome' },
      ],
    },
    {
      group: 'Archival & Governance',
      items: [
        { label: 'Clearance Approvals', href: '/admin/clearance-approvals', icon: 'verified', adminOnly: true },
        { label: 'Content Engine', href: '/admin/content', icon: 'auto_stories' },
        { label: 'Treaty Audit Log', href: '/admin/treaty-audit', icon: 'verified_user' },
      ],
    },
  ];

  const filteredNavItems = navItems.map((grp) => ({
    ...grp,
    items: grp.items.filter((item) => !item.adminOnly || user.role === 'ADMIN'),
  }));

  return (
    <div className="min-h-screen bg-surface font-body-md text-on-surface antialiased flex flex-col">
      {/* ========================================================= */}
      {/* DESKTOP FIXED SIDEBAR (72 = 18rem = 288px)                 */}
      {/* ========================================================= */}
      <aside className="hidden lg:flex fixed left-0 top-0 h-screen w-72 bg-surface-container-lowest shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-50 flex-col justify-between overflow-y-auto border-r border-outline-variant/30">
        <div className="flex flex-col">
          {/* Institutional Brand Header */}
          <div className="p-space-lg flex items-center gap-space-sm border-b border-outline-variant/20">
            <div className="w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center font-headline-sm text-lg font-bold tracking-tighter shadow-sm">
              AX
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="font-headline-sm text-base tracking-tight font-bold text-primary font-serif">
                  AntherXH
                </span>
                <span className="px-1.5 py-0.2 rounded bg-primary-fixed text-on-primary-fixed font-label-sm text-[10px] font-bold uppercase">
                  SIH 2026
                </span>
              </div>
              <span className="font-label-sm text-[10px] text-outline tracking-wider uppercase">
                Polar Knowledge Prototype
              </span>
            </div>
          </div>

          {/* Sync Status Badge */}
          <div className="px-space-md py-space-xs my-2">
            <div className="px-3 py-1.5 rounded-lg bg-surface-container-low flex items-center justify-between font-data-tabular text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-tertiary-container animate-ping" />
                <span className="font-label-sm text-[11px] text-outline uppercase font-semibold">
                  Registry Sync
                </span>
              </div>
              <span className="font-label-sm text-[11px] font-bold text-tertiary">ONLINE 100%</span>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="flex flex-col gap-4 px-space-md mt-1">
            {filteredNavItems.map((grp) => (
              <div key={grp.group} className="flex flex-col gap-1">
                <div className="px-3 pb-1 font-label-sm text-[10px] text-outline uppercase tracking-wider font-semibold">
                  {grp.group}
                </div>
                {grp.items.map((item) => {
                  const isActive =
                    item.href === '/admin'
                      ? pathname === '/admin'
                      : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-3 px-3 py-2 rounded-xl transition-all text-xs font-semibold ${
                        isActive
                          ? 'bg-secondary-container text-on-secondary-fixed shadow-xs font-bold'
                          : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                      }`}
                    >
                      <span className={`material-symbols-outlined text-[19px] ${isActive ? 'text-primary' : 'text-outline'}`}>
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        {/* Bottom Cryo-Vault Monitor & User Exit */}
        <div className="p-space-md flex flex-col gap-3 border-t border-outline-variant/20">
          <div className="p-3 rounded-xl bg-surface-container-low flex flex-col gap-2 shadow-xs border border-outline-variant/30">
            <div className="flex items-center justify-between text-xs">
              <span className="font-label-sm text-[10px] text-outline font-semibold uppercase tracking-wider">
                Goa Cryo-Vault
              </span>
              <span className="font-data-tabular font-bold text-primary">-20.4°C</span>
            </div>
            <div className="w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden">
              <div className="bg-primary-container h-full w-[99.98%]" />
            </div>
            <div className="flex items-center justify-between font-label-sm text-[11px] text-on-surface-variant">
              <span>4,800m Intact Core</span>
              <span className="text-tertiary font-bold">99.98% Up</span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1 text-xs">
            <Link
              href="/"
              className="flex items-center gap-1.5 text-on-surface-variant hover:text-primary transition-colors font-semibold"
            >
              <span className="material-symbols-outlined text-[18px]">public</span>
              <span>Portal</span>
            </Link>

            <button
              type="button"
              onClick={() => signOut({ callbackUrl: '/login' })}
              className="flex items-center gap-1.5 text-error hover:text-on-error-container font-semibold transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">logout</span>
              <span>Exit</span>
            </button>
          </div>
        </div>
      </aside>

      {/* ========================================================= */}
      {/* MAIN LAYOUT WRAPPER                                       */}
      {/* ========================================================= */}
      <div className="lg:pl-72 flex-1 flex flex-col min-w-0">
        {/* Top Header Command Bar */}
        <header className="sticky top-0 z-40 h-16 bg-surface-container-lowest/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] px-4 sm:px-6 lg:px-8 flex items-center justify-between border-b border-outline-variant/30">
          {/* Left: Mobile hamburger & Search input */}
          <div className="flex items-center gap-3 flex-1 max-w-2xl">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-on-surface-variant hover:bg-surface-container"
              aria-label="Toggle navigation drawer"
            >
              <span className="material-symbols-outlined text-[22px]">menu</span>
            </button>

            <div className="relative w-full max-w-md">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]">
                search
              </span>
              <input
                type="text"
                placeholder="Search polar repositories, NetCDF strata, boreholes..."
                className="w-full pl-9 pr-4 py-1.5 bg-surface-container-low text-on-surface placeholder:text-outline rounded-xl font-body-sm text-xs outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20 transition-all border border-outline-variant/30"
              />
            </div>

            {/* Station HUD Chips */}
            <div className="hidden xl:flex items-center gap-2 pl-2">
              <div className="px-2 py-1 rounded-lg bg-surface-container-low flex items-center gap-1.5 font-data-tabular text-[11px]">
                <span className="w-1.5 h-1.5 rounded-full bg-tertiary-container animate-pulse" />
                <span className="font-label-sm text-outline uppercase font-semibold">Bharati</span>
                <span className="font-semibold text-on-surface">-28.4°C</span>
              </div>
              <div className="px-2 py-1 rounded-lg bg-surface-container-low flex items-center gap-1.5 font-data-tabular text-[11px]">
                <span className="w-1.5 h-1.5 rounded-full bg-tertiary-container animate-pulse" />
                <span className="font-label-sm text-outline uppercase font-semibold">Maitri</span>
                <span className="font-semibold text-on-surface">-19.1°C</span>
              </div>
              <div className="px-2 py-1 rounded-lg bg-surface-container-low flex items-center gap-1.5 font-data-tabular text-[11px]">
                <span className="w-1.5 h-1.5 rounded-full bg-primary-container" />
                <span className="font-label-sm text-outline uppercase font-semibold">Himadri</span>
                <span className="font-semibold text-on-surface">-4.2°C</span>
              </div>
            </div>
          </div>

          {/* Right Profile & Notifications Ribbon */}
          <div className="flex items-center gap-3">
            <Link
              href="/admin/ingest"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary hover:bg-primary/95 text-on-primary font-label-sm text-xs font-semibold shadow-xs transition-all"
            >
              <span className="material-symbols-outlined text-[16px]">cloud_upload</span>
              <span>Upload Batch</span>
            </Link>

            <div className="h-6 w-px bg-outline-variant/40 hidden sm:block" />

            <div className="flex items-center gap-2.5">
              <div className="flex flex-col text-right hidden sm:flex">
                <span className="font-label-md text-xs font-bold text-on-surface">
                  {user.name || 'Dr. Curator'}
                </span>
                <span className="font-label-sm text-[10px] text-outline truncate max-w-[170px]">
                  {user.designation || 'Chief Data Curator · Tier 4'}
                </span>
              </div>

              <div className="w-8 h-8 rounded-full bg-primary text-on-primary font-bold flex items-center justify-center text-xs shadow-xs">
                {user.name ? user.name.charAt(0) : 'C'}
              </div>
            </div>
          </div>
        </header>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-surface-container-lowest border-b border-outline-variant/30 p-4 shadow-lg flex flex-col gap-2">
            {filteredNavItems.flatMap((g) => g.items).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold hover:bg-surface-container"
              >
                <span className="material-symbols-outlined text-[18px] text-primary">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            ))}
            <div className="pt-2 border-t border-outline-variant/30 flex justify-between">
              <Link href="/" className="text-xs text-secondary hover:text-primary font-semibold">
                Public Portal
              </Link>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: '/login' })}
                className="text-xs text-error font-semibold"
              >
                Sign Out
              </button>
            </div>
          </div>
        )}

        {/* Main Content Pane */}
        <main className="flex-1 w-full">{children}</main>

        {/* Visible Admin Footer Note */}
        <footer className="w-full border-t border-outline-variant/30 py-3.5 px-6 bg-surface-container-lowest text-center">
          <p className="font-mono text-[11px] text-secondary font-medium max-w-4xl mx-auto">
            Prototype built for Smart India Hackathon 2026 (PS 26063). Not an official NCPOR or Ministry of Earth Sciences website. All data is sample or simulated content.
          </p>
        </footer>
      </div>
    </div>
  );
}
