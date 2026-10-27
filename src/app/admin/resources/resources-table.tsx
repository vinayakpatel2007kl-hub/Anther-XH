'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface DatasetItem {
  id: string;
  title: string;
  slug: string;
  archivalCode: string;
  doi: string;
  resourceType: string;
  category: string;
  region: string;
  clearanceTier: string;
  status: string;
  fileFormat: string;
  citationCount: number;
  downloadCount: number;
  createdAt: string;
  publicSummary: string;
  technicalAbstract: string;
  stationName?: string;
  expeditionCode?: string;
}

interface ResourcesTableProps {
  initialDatasets: DatasetItem[];
}

export function ResourcesTable({ initialDatasets }: ResourcesTableProps) {
  const router = useRouter();
  const [datasets, setDatasets] = useState<DatasetItem[]>(initialDatasets);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [selectedTier, setSelectedTier] = useState('ALL');

  // Modal States
  const [editingItem, setEditingItem] = useState<DatasetItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<DatasetItem | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Filter datasets
  const filteredDatasets = datasets.filter((item) => {
    const matchesSearch =
      searchTerm === '' ||
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.archivalCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.doi.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType = selectedType === 'ALL' || item.resourceType === selectedType;
    const matchesStatus = selectedStatus === 'ALL' || item.status === selectedStatus;
    const matchesTier = selectedTier === 'ALL' || item.clearanceTier === selectedTier;

    return matchesSearch && matchesType && matchesStatus && matchesTier;
  });

  // Handle Edit Submit
  const handleEditSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingItem) return;
    setIsSubmitting(true);
    setFeedbackMsg(null);

    const formData = new FormData(e.currentTarget);
    const updatedData = {
      title: formData.get('title') as string,
      publicSummary: formData.get('publicSummary') as string,
      status: formData.get('status') as string,
      clearanceTier: formData.get('clearanceTier') as string,
      resourceType: formData.get('resourceType') as string,
    };

    try {
      const res = await fetch(`/api/admin/resources/${editingItem.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData),
      });

      if (!res.ok) throw new Error('Failed to update resource');

      const data = await res.json();
      setDatasets((prev) =>
        prev.map((d) => (d.id === editingItem.id ? { ...d, ...updatedData } : d))
      );
      setEditingItem(null);
      setFeedbackMsg({ type: 'success', text: `Resource "${updatedData.title}" updated successfully.` });
    } catch (err: any) {
      setFeedbackMsg({ type: 'error', text: err?.message || 'Error updating resource' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Create Submit
  const handleCreateSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFeedbackMsg(null);

    const formData = new FormData(e.currentTarget);
    const newResource = {
      title: formData.get('title') as string,
      publicSummary: formData.get('publicSummary') as string,
      resourceType: formData.get('resourceType') as string,
      category: formData.get('category') as string,
      region: formData.get('region') as string,
      clearanceTier: formData.get('clearanceTier') as string,
      status: formData.get('status') as string,
    };

    try {
      const res = await fetch('/api/admin/resources', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newResource),
      });

      if (!res.ok) throw new Error('Failed to create resource');

      const data = await res.json();
      const createdItem: DatasetItem = {
        ...data.dataset,
        createdAt: new Date().toISOString(),
      };
      setDatasets((prev) => [createdItem, ...prev]);
      setIsCreateOpen(false);
      setFeedbackMsg({ type: 'success', text: `Resource "${createdItem.title}" created successfully.` });
    } catch (err: any) {
      setFeedbackMsg({ type: 'error', text: err?.message || 'Error creating resource' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Delete
  const handleDeleteConfirm = async () => {
    if (!deletingItem) return;
    setIsSubmitting(true);
    setFeedbackMsg(null);

    try {
      const res = await fetch(`/api/admin/resources/${deletingItem.id}`, {
        method: 'DELETE',
      });

      if (!res.ok) throw new Error('Failed to delete resource');

      setDatasets((prev) => prev.filter((d) => d.id !== deletingItem.id));
      setFeedbackMsg({ type: 'success', text: `Resource "${deletingItem.title}" removed from repository.` });
      setDeletingItem(null);
    } catch (err: any) {
      setFeedbackMsg({ type: 'error', text: err?.message || 'Error deleting resource' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Alert Notice */}
      {feedbackMsg && (
        <div
          className={`p-4 rounded-xl text-xs flex items-center justify-between border ${
            feedbackMsg.type === 'success'
              ? 'bg-tertiary/15 text-tertiary border-tertiary/30'
              : 'bg-error-container text-on-error-container border-error/30'
          }`}
        >
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px]">
              {feedbackMsg.type === 'success' ? 'check_circle' : 'error'}
            </span>
            <span className="font-semibold">{feedbackMsg.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackMsg(null)}
            className="text-xs hover:opacity-80"
          >
            ✕
          </button>
        </div>
      )}

      {/* Control Bar: Search, Filters, and New Resource Action */}
      <div className="p-4 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]">
            search
          </span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filter by title, archival code, or DOI..."
            className="w-full pl-9 pr-4 py-2 bg-surface-container-low text-on-surface placeholder:text-outline rounded-xl text-xs font-body-sm outline-none border border-outline-variant/30 focus:border-primary focus:ring-1 focus:ring-primary/20"
          />
        </div>

        {/* Filter Dropdowns */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-label-sm">
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg bg-surface-container-low border border-outline-variant/30 text-on-surface font-semibold"
          >
            <option value="ALL">All Types</option>
            <option value="DATASET">Dataset</option>
            <option value="REPORT">Report</option>
            <option value="PUBLICATION">Publication</option>
            <option value="PHOTO">Photo</option>
            <option value="VIDEO">Video</option>
            <option value="ACTIVITY">Activity</option>
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg bg-surface-container-low border border-outline-variant/30 text-on-surface font-semibold"
          >
            <option value="ALL">All Status</option>
            <option value="PUBLISHED">Published</option>
            <option value="IN_REVIEW">In Review</option>
            <option value="DRAFT">Draft</option>
            <option value="ARCHIVED">Archived</option>
          </select>

          <select
            value={selectedTier}
            onChange={(e) => setSelectedTier(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg bg-surface-container-low border border-outline-variant/30 text-on-surface font-semibold"
          >
            <option value="ALL">All Tiers</option>
            <option value="TIER_1">Tier 1</option>
            <option value="TIER_2">Tier 2</option>
            <option value="TIER_3">Tier 3</option>
            <option value="TIER_4">Tier 4</option>
          </select>

          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-primary hover:bg-primary/95 text-on-primary font-bold flex items-center gap-1.5 transition-all shadow-xs"
          >
            <span className="material-symbols-outlined text-[16px]">add</span>
            <span>New Resource</span>
          </button>
        </div>
      </div>

      {/* Resource Count Summary */}
      <div className="flex items-center justify-between text-xs text-secondary font-data-tabular">
        <span>
          Showing <strong>{filteredDatasets.length}</strong> of <strong>{datasets.length}</strong> cataloged resources
        </span>
        <span>Antarctic Treaty Art. III Principles (Demo)</span>
      </div>

      {/* Main Table */}
      <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-data-tabular">
            <thead>
              <tr className="border-b border-outline-variant/30 bg-surface-container-low/40 text-outline uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4">Archival Code &amp; Title</th>
                <th className="py-3 px-3">Type</th>
                <th className="py-3 px-3">Region &amp; Category</th>
                <th className="py-3 px-3">Clearance</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Engagement</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/20">
              {filteredDatasets.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-secondary">
                    No matching resources found. Adjust your search or filters.
                  </td>
                </tr>
              ) : (
                filteredDatasets.map((item) => (
                  <tr key={item.id} className="hover:bg-surface-container-low/60 transition-colors">
                    {/* Archival Code & Title */}
                    <td className="py-3 px-4 max-w-xs">
                      <div className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono text-outline">{item.archivalCode}</span>
                          <span className="text-[10px] font-mono text-primary select-all">DOI: {item.doi} (Demo ID / not a registered DOI)</span>
                        </div>
                        <span className="font-semibold text-on-surface line-clamp-1 text-sm font-serif">
                          {item.title}
                        </span>
                        <p className="text-secondary text-[11px] line-clamp-1">{item.publicSummary}</p>
                      </div>
                    </td>

                    {/* Payload Type */}
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-[#0B1F33] text-on-primary border-l-2 border-tertiary-container">
                        {item.resourceType}
                      </span>
                    </td>

                    {/* Region & Category */}
                    <td className="py-3 px-3 text-secondary">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-on-surface font-semibold text-[11px]">{item.region.replace('_', ' ')}</span>
                        <span className="text-[10px] text-outline">{item.category.replace('_', ' ')}</span>
                      </div>
                    </td>

                    {/* Clearance Tier */}
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-surface-container text-on-surface-variant">
                        {item.clearanceTier.replace('_', ' ')}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          item.status === 'PUBLISHED'
                            ? 'bg-tertiary/15 text-tertiary'
                            : item.status === 'IN_REVIEW'
                            ? 'bg-primary-fixed text-on-primary-fixed'
                            : item.status === 'DRAFT'
                            ? 'bg-[#F5A524]/20 text-[#9a5c00]'
                            : 'bg-surface-container text-outline'
                        }`}
                      >
                        {item.status.replace('_', ' ')}
                      </span>
                    </td>

                    {/* Engagement */}
                    <td className="py-3 px-3 text-secondary text-[11px]">
                      <div className="flex items-center gap-2">
                        <span>{item.citationCount} cites</span>
                        <span>•</span>
                        <span>{item.downloadCount} dl</span>
                      </div>
                    </td>

                    {/* Action Buttons */}
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/repository/${item.slug}`}
                          title="View in Public Repository"
                          className="p-1.5 rounded-lg text-outline hover:text-primary hover:bg-surface-container transition-colors"
                        >
                          <span className="material-symbols-outlined text-[16px]">open_in_new</span>
                        </Link>

                        <button
                          type="button"
                          onClick={() => setEditingItem(item)}
                          title="Edit Resource"
                          className="p-1.5 rounded-lg text-outline hover:text-on-surface hover:bg-surface-container transition-colors"
                        >
                          <span className="material-symbols-outlined text-[16px]">edit</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeletingItem(item)}
                          title="Delete Resource"
                          className="p-1.5 rounded-lg text-outline hover:text-error hover:bg-error-container transition-colors"
                        >
                          <span className="material-symbols-outlined text-[16px]">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================= */}
      {/* EDIT MODAL DIALOG                                         */}
      {/* ========================================================= */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#081d30]/60 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-xl bg-surface-container-lowest rounded-2xl shadow-2xl border border-outline-variant/30 p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-outline-variant/20 pb-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px]">edit_note</span>
                <h3 className="font-headline-sm text-lg font-serif font-semibold text-on-surface">
                  Edit Scientific Resource
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="text-outline hover:text-on-surface text-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="flex flex-col gap-4 text-xs font-label-sm">
              <div>
                <label className="block text-outline uppercase font-semibold mb-1">Title</label>
                <input
                  type="text"
                  name="title"
                  defaultValue={editingItem.title}
                  required
                  className="w-full p-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface font-body-md text-xs outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-outline uppercase font-semibold mb-1">Public Plain-Language Summary</label>
                <textarea
                  name="publicSummary"
                  defaultValue={editingItem.publicSummary}
                  rows={3}
                  required
                  className="w-full p-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface font-body-md text-xs outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-outline uppercase font-semibold mb-1">Payload Type</label>
                  <select
                    name="resourceType"
                    defaultValue={editingItem.resourceType}
                    className="w-full p-2 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface"
                  >
                    <option value="DATASET">DATASET</option>
                    <option value="REPORT">REPORT</option>
                    <option value="PUBLICATION">PUBLICATION</option>
                    <option value="PHOTO">PHOTO</option>
                    <option value="VIDEO">VIDEO</option>
                    <option value="ACTIVITY">ACTIVITY</option>
                  </select>
                </div>

                <div>
                  <label className="block text-outline uppercase font-semibold mb-1">Clearance Tier</label>
                  <select
                    name="clearanceTier"
                    defaultValue={editingItem.clearanceTier}
                    className="w-full p-2 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface"
                  >
                    <option value="TIER_1">Tier 1 (Public)</option>
                    <option value="TIER_2">Tier 2 (Academic)</option>
                    <option value="TIER_3">Tier 3 (PI Sensors)</option>
                    <option value="TIER_4">Tier 4 (Vault Aliquots)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-outline uppercase font-semibold mb-1">Status</label>
                  <select
                    name="status"
                    defaultValue={editingItem.status}
                    className="w-full p-2 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface"
                  >
                    <option value="PUBLISHED">PUBLISHED</option>
                    <option value="IN_REVIEW">IN_REVIEW</option>
                    <option value="DRAFT">DRAFT</option>
                    <option value="ARCHIVED">ARCHIVED</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-outline-variant/20">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-primary hover:bg-primary/95 text-on-primary font-bold shadow-xs disabled:opacity-50"
                >
                  {isSubmitting ? 'Saving Changes...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* CREATE RESOURCE MODAL DIALOG                               */}
      {/* ========================================================= */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#081d30]/60 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-xl bg-surface-container-lowest rounded-2xl shadow-2xl border border-outline-variant/30 p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-outline-variant/20 pb-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px]">add_circle</span>
                <h3 className="font-headline-sm text-lg font-serif font-semibold text-on-surface">
                  Catalog New Polar Resource
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                className="text-outline hover:text-on-surface text-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="flex flex-col gap-4 text-xs font-label-sm">
              <div>
                <label className="block text-outline uppercase font-semibold mb-1">Title</label>
                <input
                  type="text"
                  name="title"
                  placeholder="e.g. Kongsfjorden Multi-Depth CTD Salinity Profile"
                  required
                  className="w-full p-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface font-body-md text-xs outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-outline uppercase font-semibold mb-1">Public Summary</label>
                <textarea
                  name="publicSummary"
                  placeholder="2-3 sentence overview for research discovery and treaty access..."
                  rows={3}
                  required
                  className="w-full p-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface font-body-md text-xs outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div>
                  <label className="block text-outline uppercase font-semibold mb-1">Type</label>
                  <select
                    name="resourceType"
                    defaultValue="DATASET"
                    className="w-full p-2 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface"
                  >
                    <option value="DATASET">DATASET</option>
                    <option value="REPORT">REPORT</option>
                    <option value="PUBLICATION">PUBLICATION</option>
                    <option value="PHOTO">PHOTO</option>
                    <option value="VIDEO">VIDEO</option>
                    <option value="ACTIVITY">ACTIVITY</option>
                  </select>
                </div>

                <div>
                  <label className="block text-outline uppercase font-semibold mb-1">Category</label>
                  <select
                    name="category"
                    defaultValue="ICE_CORES"
                    className="w-full p-2 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface"
                  >
                    <option value="ICE_CORES">ICE_CORES</option>
                    <option value="METEOROLOGY">METEOROLOGY</option>
                    <option value="OCEANOGRAPHY">OCEANOGRAPHY</option>
                    <option value="GLACIOLOGY">GLACIOLOGY</option>
                    <option value="MICROBIAL_GENOMICS">MICROBIAL</option>
                  </select>
                </div>

                <div>
                  <label className="block text-outline uppercase font-semibold mb-1">Region</label>
                  <select
                    name="region"
                    defaultValue="ANTARCTICA"
                    className="w-full p-2 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface"
                  >
                    <option value="ANTARCTICA">ANTARCTICA</option>
                    <option value="ARCTIC">ARCTIC</option>
                    <option value="SOUTHERN_OCEAN">SOUTHERN OCEAN</option>
                    <option value="HIMALAYAS">HIMALAYAS</option>
                  </select>
                </div>

                <div>
                  <label className="block text-outline uppercase font-semibold mb-1">Clearance</label>
                  <select
                    name="clearanceTier"
                    defaultValue="TIER_1"
                    className="w-full p-2 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface"
                  >
                    <option value="TIER_1">Tier 1</option>
                    <option value="TIER_2">Tier 2</option>
                    <option value="TIER_3">Tier 3</option>
                    <option value="TIER_4">Tier 4</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-outline uppercase font-semibold mb-1">Publish Status</label>
                <select
                  name="status"
                  defaultValue="PUBLISHED"
                  className="w-full p-2 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface"
                >
                  <option value="PUBLISHED">PUBLISHED (Visible immediately in Knowledge Lake)</option>
                  <option value="IN_REVIEW">IN_REVIEW (Hold for AI/Curator Review)</option>
                  <option value="DRAFT">DRAFT</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-outline-variant/20">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-primary hover:bg-primary/95 text-on-primary font-bold shadow-xs disabled:opacity-50"
                >
                  {isSubmitting ? 'Cataloging...' : 'Catalog Resource'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* DELETE CONFIRMATION MODAL                                 */}
      {/* ========================================================= */}
      {deletingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#081d30]/60 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-surface-container-lowest rounded-2xl shadow-2xl border border-error/30 p-6 flex flex-col gap-4 text-center">
            <div className="w-12 h-12 rounded-full bg-error-container text-error flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-[24px]">delete</span>
            </div>
            <div>
              <h3 className="font-headline-sm text-lg font-serif font-semibold text-on-surface">
                Delete Polar Resource?
              </h3>
              <p className="font-body-sm text-secondary text-xs mt-1">
                Are you sure you want to permanently remove <strong className="text-on-surface">&quot;{deletingItem.title}&quot;</strong> ({deletingItem.archivalCode})? All associated vector embeddings and chunk indexes will be purged.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeletingItem(null)}
                className="px-4 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={isSubmitting}
                className="px-5 py-2 rounded-xl bg-error hover:bg-error/90 text-on-error text-xs font-bold shadow-xs disabled:opacity-50"
              >
                {isSubmitting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
