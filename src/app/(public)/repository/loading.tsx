import React from 'react';
import { PortalHeader } from '@/components/layout/portal-header';
import { PortalFooter } from '@/components/layout/portal-footer';

export default function RepositoryLoading() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <PortalHeader />
      <main className="w-full pt-28 pb-16">
        {/* Banner Skeleton */}
        <div className="w-full bg-surface-container-lowest border-b border-outline-variant/30 py-8 px-margin-mobile md:px-margin-tablet lg:px-margin">
          <div className="max-w-[1440px] mx-auto flex flex-col gap-4">
            <div className="h-4 w-48 bg-surface-container-high rounded animate-pulse" />
            <div className="h-10 w-96 bg-surface-container-high rounded animate-pulse" />
            <div className="h-5 w-2/3 bg-surface-container rounded animate-pulse" />
            <div className="h-12 w-full bg-surface-container-low rounded-xl animate-pulse mt-2" />
          </div>
        </div>

        {/* Content Skeleton */}
        <div className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin pt-8 flex flex-col lg:flex-row gap-8">
          {/* Sidebar Skeleton */}
          <div className="w-full lg:w-72 shrink-0 flex flex-col gap-6">
            <div className="h-48 rounded-xl bg-surface-container-lowest border border-outline-variant/30 p-4 animate-pulse" />
            <div className="h-48 rounded-xl bg-surface-container-lowest border border-outline-variant/30 p-4 animate-pulse" />
          </div>

          {/* Cards Skeleton */}
          <div className="flex-1 flex flex-col gap-4">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="p-6 rounded-xl bg-surface-container-lowest border border-outline-variant/40 shadow-xs flex flex-col gap-4 animate-pulse"
              >
                <div className="flex justify-between items-center">
                  <div className="h-5 w-24 bg-surface-container-high rounded" />
                  <div className="h-5 w-36 bg-surface-container rounded" />
                </div>
                <div className="h-7 w-3/4 bg-surface-container-high rounded" />
                <div className="h-4 w-full bg-surface-container rounded" />
                <div className="h-4 w-2/3 bg-surface-container rounded" />
                <div className="h-12 w-full bg-surface-container-low rounded-lg" />
              </div>
            ))}
          </div>
        </div>
      </main>
      <PortalFooter />
    </div>
  );
}
