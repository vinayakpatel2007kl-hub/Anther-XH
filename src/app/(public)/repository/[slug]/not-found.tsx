import React from 'react';
import Link from 'next/link';
import { PortalHeader } from '@/components/layout/portal-header';
import { PortalFooter } from '@/components/layout/portal-footer';

export default function ResourceNotFound() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <PortalHeader />
      <main className="w-full pt-32 pb-20 flex-1 flex flex-col items-center justify-center p-8 text-center">
        <div className="w-16 h-16 rounded-2xl bg-surface-container flex items-center justify-center text-outline mb-4">
          <span className="material-symbols-outlined text-[36px]">dataset</span>
        </div>
        <h2 className="font-headline-md text-headline-md text-on-surface font-serif">
          Polar Dataset Not Found
        </h2>
        <p className="font-body-md text-secondary max-w-md mt-2 mb-6">
          The requested borehole stratigraphy record or scientific payload does not exist or has been relocated within the NCPOR knowledge repository.
        </p>
        <Link
          href="/repository"
          className="px-5 py-2.5 rounded-lg bg-primary text-on-primary font-label-md font-semibold hover:bg-primary/95 transition-all shadow-xs"
        >
          Return to Repository Search
        </Link>
      </main>
      <PortalFooter />
    </div>
  );
}
