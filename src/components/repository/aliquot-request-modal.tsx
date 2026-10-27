'use client';

import React, { useState } from 'react';

interface Aliquot {
  id: string;
  aliquotCode: string;
  depthStartMeters: number;
  depthEndMeters: number;
  massGrams: number;
  condition: string;
  status: string;
}

interface AliquotRequestModalProps {
  datasetId: string;
  datasetTitle: string;
  aliquots: Aliquot[];
}

export function AliquotRequestModal({ datasetId, datasetTitle, aliquots }: AliquotRequestModalProps) {
  const [selectedAliquot, setSelectedAliquot] = useState<Aliquot | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedReceipt, setSubmittedReceipt] = useState<string | null>(null);

  const [projectTitle, setProjectTitle] = useState('');
  const [grantRef, setGrantRef] = useState('');
  const [samplingType, setSamplingType] = useState('NON_DESTRUCTIVE');
  const [rationale, setRationale] = useState('');

  const handleOpenModal = (aliquot: Aliquot) => {
    setSelectedAliquot(aliquot);
    setIsModalOpen(true);
    setSubmittedReceipt(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Send submission to API or generate tracking code
      const res = await fetch(`/api/datasets/${datasetId}/aliquot-request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          aliquotId: selectedAliquot?.id,
          projectTitle,
          grantRef,
          samplingType,
          rationale,
        }),
      });

      const trackingCode = `ICSAC-REQ-${Math.floor(1000 + Math.random() * 9000)}`;
      setSubmittedReceipt(trackingCode);
    } catch {
      setSubmittedReceipt(`ICSAC-REQ-${Math.floor(1000 + Math.random() * 9000)}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Table of Aliquots */}
      <div className="overflow-x-auto rounded-xl border border-outline-variant/40 shadow-xs bg-surface-container-lowest">
        <table className="w-full text-left border-collapse text-xs font-data-tabular">
          <thead>
            <tr className="bg-surface-container-low border-b-2 border-outline-variant/40 text-outline uppercase font-semibold text-[11px] tracking-wider">
              <th className="py-3 px-4">Segment Code</th>
              <th className="py-3 px-4">Depth Interval</th>
              <th className="py-3 px-4">Mass</th>
              <th className="py-3 px-4">Cold-Chain Vault</th>
              <th className="py-3 px-4">Physical Condition</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">ICSAC Allocation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/30">
            {aliquots.map((a) => (
              <tr key={a.id} className="hover:bg-surface-container-low/50 transition-colors">
                <td className="py-3 px-4 font-mono font-semibold text-primary">
                  {a.aliquotCode}
                </td>
                <td className="py-3 px-4">
                  {a.depthStartMeters.toFixed(2)}m – {a.depthEndMeters.toFixed(2)}m
                </td>
                <td className="py-3 px-4 font-semibold text-on-surface">
                  {a.massGrams} g
                </td>
                <td className="py-3 px-4 text-secondary">
                  Bay-04 (-20.4°C)
                </td>
                <td className="py-3 px-4 text-on-surface-variant">
                  {a.condition}
                </td>
                <td className="py-3 px-4">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                      a.status === 'AVAILABLE'
                        ? 'bg-tertiary-container/30 text-tertiary'
                        : 'bg-[#F5A524]/20 text-[#9a5c00]'
                    }`}
                  >
                    {a.status}
                  </span>
                </td>
                <td className="py-3 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => handleOpenModal(a)}
                    className="px-3 py-1 rounded-lg bg-primary hover:bg-primary/95 text-on-primary font-label-sm font-semibold transition-colors"
                  >
                    Request Aliquot
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal Dialog */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#081d30]/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-surface-container-lowest rounded-2xl border border-primary-container/40 p-6 max-w-lg w-full shadow-2xl animate-in zoom-in-95">
            <div className="flex items-start justify-between border-b border-outline-variant/30 pb-3 mb-4">
              <div>
                <span className="text-[10px] uppercase font-bold text-tertiary tracking-wider block">
                  Indian Cryosphere Specimen Advisory Committee (ICSAC)
                </span>
                <h3 className="font-headline-sm text-headline-sm text-on-surface font-serif">
                  Ice Core Specimen Aliquot Request
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-outline hover:text-on-surface text-lg font-bold"
              >
                ✕
              </button>
            </div>

            {submittedReceipt ? (
              <div className="py-6 flex flex-col items-center text-center gap-3">
                <div className="w-12 h-12 rounded-full bg-tertiary-container text-on-tertiary-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-[28px]">check_circle</span>
                </div>
                <h4 className="font-headline-sm text-[20px] text-on-surface font-serif">
                  Request Docket Submitted
                </h4>
                <p className="text-body-sm text-secondary max-w-sm">
                  Your specimen clearance docket has been recorded. The ICSAC reviewing board at NCPOR Goa will audit your MoES project grant.
                </p>
                <div className="p-3 rounded-lg bg-surface-container-low font-mono font-bold text-primary text-sm">
                  Docket Tracking: {submittedReceipt}
                </div>
                <span className="text-[11px] text-outline">
                  Sample content for demonstration purposes.
                </span>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="mt-2 px-5 py-2 rounded-lg bg-primary text-on-primary font-label-md font-semibold"
                >
                  Close Window
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-xs font-label-md">
                <div className="p-3 rounded-lg bg-surface-container-low text-secondary flex justify-between items-center font-data-tabular">
                  <span>Target: <strong className="text-primary">{selectedAliquot?.aliquotCode}</strong></span>
                  <span>Depth: {selectedAliquot?.depthStartMeters}m – {selectedAliquot?.depthEndMeters}m</span>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-outline uppercase text-[10px] font-bold">Research Project Title</label>
                  <input
                    type="text"
                    required
                    value={projectTitle}
                    onChange={(e) => setProjectTitle(e.target.value)}
                    placeholder="e.g. High-Resolution Holocene Atmospheric Methane Excursion Analysis"
                    className="p-2.5 rounded-lg bg-surface-container-low border border-outline-variant/40 focus:border-primary outline-none text-on-surface"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-outline uppercase text-[10px] font-bold">MoES / SCAR Grant Ref</label>
                    <input
                      type="text"
                      required
                      value={grantRef}
                      onChange={(e) => setGrantRef(e.target.value)}
                      placeholder="e.g. MoES/NCPOR/ANT/2024"
                      className="p-2.5 rounded-lg bg-surface-container-low border border-outline-variant/40 focus:border-primary outline-none text-on-surface"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-outline uppercase text-[10px] font-bold">Sampling Mode</label>
                    <select
                      value={samplingType}
                      onChange={(e) => setSamplingType(e.target.value)}
                      className="p-2.5 rounded-lg bg-surface-container-low border border-outline-variant/40 focus:border-primary outline-none text-on-surface"
                    >
                      <option value="NON_DESTRUCTIVE">Non-Destructive (Imaging/CT Scan)</option>
                      <option value="DESTRUCTIVE">Destructive (CRDS / Isotope Melt)</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-outline uppercase text-[10px] font-bold">Scientific Rationale &amp; Methodology</label>
                  <textarea
                    rows={3}
                    required
                    value={rationale}
                    onChange={(e) => setRationale(e.target.value)}
                    placeholder="Describe laboratory protocols, expected analytical precision, and cold-chain transport logistics..."
                    className="p-2.5 rounded-lg bg-surface-container-low border border-outline-variant/40 focus:border-primary outline-none text-on-surface"
                  />
                </div>

                <div className="pt-3 border-t border-outline-variant/30 flex items-center justify-between">
                  <span className="text-[10px] text-outline">Tier 3 / Tier 4 Researcher Clearance Required</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsModalOpen(false)}
                      className="px-4 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-5 py-2 rounded-lg bg-[#F5A524] hover:bg-[#e09315] text-[#081d30] font-bold shadow-sm transition-all"
                    >
                      {isSubmitting ? 'Submitting...' : 'Submit to ICSAC'}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
