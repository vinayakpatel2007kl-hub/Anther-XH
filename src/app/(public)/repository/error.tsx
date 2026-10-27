'use client';

import React from 'react';
import Link from 'next/link';

export default function RepositoryError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center p-8 text-center bg-background">
      <div className="w-16 h-16 rounded-2xl bg-error-container text-error flex items-center justify-center mb-4">
        <span className="material-symbols-outlined text-[32px]">warning</span>
      </div>
      <h2 className="font-headline-md text-headline-md text-on-surface font-serif">
        Repository Retrieval Error
      </h2>
      <p className="font-body-md text-secondary max-w-md mt-2 mb-6">
        An error occurred while querying the polar knowledge lake. The telemetry node might be undergoing calibration.
      </p>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="px-5 py-2.5 rounded-lg bg-primary text-on-primary font-label-md font-semibold hover:bg-primary/95 transition-all"
        >
          Retry Retrieval
        </button>
        <Link
          href="/"
          className="px-5 py-2.5 rounded-lg bg-surface-container text-on-surface font-label-md hover:bg-surface-container-high transition-colors"
        >
          Return to Portal
        </Link>
      </div>
    </div>
  );
}
