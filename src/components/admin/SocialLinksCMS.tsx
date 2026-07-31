'use client';

import React, { useState } from 'react';
import { Share2, Plus, Trash2, Save, Loader2, ExternalLink, Globe, Navigation, PanelRight } from 'lucide-react';
import { SocialIcon } from '@/components/shared/SocialIcon';
import { useRouter } from 'next/navigation';
import { ConfirmModal } from '@/components/admin/ConfirmModal';

interface SocialLinkItem {
  id: string;
  platform: string;
  url: string;
  placement: string;
  is_active: boolean;
  sort_order: number;
}

interface Props {
  initialLinks: SocialLinkItem[];
}

const PLATFORMS = [
  { id: 'linkedin', label: 'LinkedIn' },
  { id: 'github', label: 'GitHub' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'facebook', label: 'Facebook' },
  { id: 'fiverr', label: 'Fiverr' },
  { id: 'upwork', label: 'Upwork' },
  { id: 'peopleperhour', label: 'PeoplePerHour' },
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'other', label: 'Other / Custom' },
];

const PLACEMENTS = [
  { id: 'footer', label: 'Footer Icons', description: 'Social icons in the page footer', icon: Globe },
  { id: 'navbar', label: 'Navigation Header', description: 'Icons in the top navigation bar', icon: Navigation },
  { id: 'floating', label: 'Floating Side Panel', description: 'Sticky panel on screen edge', icon: PanelRight },
];

const inputClass = 'w-full h-10 px-3 rounded-btn border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-shadow';

export function SocialLinksCMS({ initialLinks }: Props) {
  const [links, setLinks] = useState<SocialLinkItem[]>(initialLinks);

  // Per-section add form state
  const [addingTo, setAddingTo] = useState<string | null>(null);
  const [newPlatform, setNewPlatform] = useState('linkedin');
  const [newUrl, setNewUrl] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  // Action states
  const [savingId, setSavingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; label: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const router = useRouter();

  const clearMessages = () => { setError(null); setSuccess(null); };

  // Local field change
  const handleChange = (id: string, field: keyof SocialLinkItem, value: any) => {
    setLinks(prev => prev.map(l => (l.id === id ? { ...l, [field]: value } : l)));
  };

  // Create link
  const handleCreate = async (placement: string) => {
    if (!newUrl.trim()) return;
    setIsCreating(true);
    clearMessages();

    const samePlace = links.filter(l => l.placement === placement);
    const maxOrder = samePlace.reduce((m, l) => Math.max(m, l.sort_order), 0);

    try {
      const res = await fetch('/api/admin/social-links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          platform: newPlatform,
          url: newUrl.trim(),
          placement,
          is_active: true,
          sort_order: maxOrder + 1,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to create');
      setLinks(prev => [...prev, json.data]);
      setNewUrl('');
      setNewPlatform('linkedin');
      setAddingTo(null);
      setSuccess('Link added successfully!');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsCreating(false);
    }
  };

  // Save link
  const handleSave = async (link: SocialLinkItem) => {
    setSavingId(link.id);
    clearMessages();
    try {
      const res = await fetch('/api/admin/social-links', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: link.id,
          payload: {
            platform: link.platform,
            url: link.url.trim(),
            placement: link.placement,
            is_active: link.is_active,
            sort_order: link.sort_order,
          },
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save');
      setSuccess('Changes saved!');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSavingId(null);
    }
  };

  // Delete link
  const handleDelete = async () => {
    if (!deleteTarget) return;
    const { id } = deleteTarget;
    setIsDeleting(true);
    clearMessages();
    try {
      const res = await fetch('/api/admin/social-links', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      if (!res.ok) { const j = await res.json(); throw new Error(j.error); }
      setLinks(prev => prev.filter(l => l.id !== id));
      setSuccess('Link deleted.');
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsDeleting(false);
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="border-b border-border pb-4">
        <h1 className="text-2xl font-display font-bold text-foreground flex items-center gap-2">
          <Share2 className="w-5 h-5 text-accent" />
          Social Media Links
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Configure your social profiles and custom links for every section of the website.
        </p>
      </div>

      {/* Notifications */}
      {error && <p className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-btn p-3">{error}</p>}
      {success && <p className="text-sm text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900/30 rounded-btn p-3">{success}</p>}

      {/* Placement Sections */}
      <div className="space-y-8">
        {PLACEMENTS.map(pl => {
          const sectionLinks = links.filter(l => l.placement === pl.id);
          const Icon = pl.icon;
          const isAddingHere = addingTo === pl.id;

          return (
            <div key={pl.id} className="bg-card border border-border rounded-card overflow-hidden">
              {/* Section Header */}
              <div className="flex items-center justify-between px-6 py-4 bg-secondary/20 border-b border-border">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-btn bg-accent/10 flex items-center justify-center text-accent">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-display font-bold text-foreground">{pl.label}</h2>
                    <p className="text-xs text-muted-foreground">{pl.description}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAddingTo(isAddingHere ? null : pl.id);
                    setNewUrl('');
                    setNewPlatform('linkedin');
                  }}
                  className="inline-flex items-center gap-1.5 h-8 px-3 bg-primary text-primary-foreground text-xs font-semibold rounded-btn hover:bg-primary/90 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Link
                </button>
              </div>

              {/* Add Form (inline, toggled) */}
              {isAddingHere && (
                <div className="px-6 py-4 bg-accent/5 border-b border-border">
                  <div className="flex flex-col sm:flex-row gap-3 items-end">
                    <div className="flex-shrink-0 w-full sm:w-44 space-y-1">
                      <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Platform</label>
                      <select
                        value={newPlatform}
                        onChange={e => setNewPlatform(e.target.value)}
                        className={inputClass}
                      >
                        {PLATFORMS.map(p => (
                          <option key={p.id} value={p.id}>{p.label}</option>
                        ))}
                      </select>
                    </div>
                    <div className="flex-1 w-full space-y-1">
                      <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Profile URL</label>
                      <input
                        type="url"
                        required
                        value={newUrl}
                        onChange={e => setNewUrl(e.target.value)}
                        placeholder="https://linkedin.com/in/username"
                        className={inputClass}
                      />
                    </div>
                    <div className="flex gap-2 w-full sm:w-auto">
                      <button
                        type="button"
                        onClick={() => handleCreate(pl.id)}
                        disabled={isCreating || !newUrl.trim()}
                        className="flex-1 sm:flex-none h-10 px-4 bg-primary text-primary-foreground text-xs font-bold rounded-btn hover:bg-primary/90 transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
                      >
                        {isCreating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                        Add
                      </button>
                      <button
                        type="button"
                        onClick={() => setAddingTo(null)}
                        className="h-10 px-3 border border-border text-xs font-semibold rounded-btn hover:bg-secondary transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Links List */}
              <div className="divide-y divide-border">
                {sectionLinks.length === 0 ? (
                  <div className="px-6 py-10 text-center">
                    <p className="text-xs text-muted-foreground">No links added to this section yet.</p>
                    <button
                      type="button"
                      onClick={() => { setAddingTo(pl.id); setNewUrl(''); setNewPlatform('linkedin'); }}
                      className="mt-2 text-xs text-accent font-semibold hover:underline"
                    >
                      + Add your first link
                    </button>
                  </div>
                ) : (
                  sectionLinks.map(link => {
                    const platLabel = PLATFORMS.find(p => p.id === link.platform)?.label || link.platform;
                    return (
                      <div key={link.id} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center gap-4 hover:bg-secondary/5 transition-colors">
                        {/* Icon + Platform selector */}
                        <div className="flex items-center gap-3 sm:w-48 flex-shrink-0">
                          <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-foreground flex-shrink-0">
                            <SocialIcon platform={link.platform} className="w-4 h-4" />
                          </div>
                          <select
                            value={link.platform}
                            onChange={e => handleChange(link.id, 'platform', e.target.value)}
                            className="flex-1 h-9 px-2 rounded-btn border border-border bg-background text-foreground text-xs font-medium focus:outline-none focus:ring-1 focus:ring-ring"
                          >
                            {PLATFORMS.map(p => (
                              <option key={p.id} value={p.id}>{p.label}</option>
                            ))}
                          </select>
                        </div>

                        {/* URL */}
                        <div className="flex-1 flex items-center gap-2">
                          <input
                            type="url"
                            value={link.url}
                            onChange={e => handleChange(link.id, 'url', e.target.value)}
                            className="flex-1 h-9 px-3 rounded-btn border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-1 focus:ring-ring"
                          />
                          <a
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-shrink-0 w-8 h-8 rounded-btn border border-border flex items-center justify-center text-muted-foreground hover:text-accent hover:border-accent/40 transition-colors"
                            title="Preview link"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>

                        {/* Controls */}
                        <div className="flex items-center gap-3 flex-shrink-0 sm:ml-2">
                          {/* Active toggle */}
                          <label className="flex items-center gap-1.5 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={link.is_active}
                              onChange={e => handleChange(link.id, 'is_active', e.target.checked)}
                              className="w-4 h-4 rounded border-border accent-accent"
                            />
                            <span className="text-xs font-medium text-muted-foreground">Active</span>
                          </label>

                          {/* Save */}
                          <button
                            onClick={() => handleSave(link)}
                            disabled={savingId === link.id}
                            className="inline-flex items-center gap-1 h-8 px-3 bg-primary text-primary-foreground text-xs font-semibold rounded-btn hover:bg-primary/90 transition-colors disabled:opacity-50"
                            title="Save changes"
                          >
                            {savingId === link.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                            Save
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => setDeleteTarget({ id: link.id, label: platLabel })}
                            className="w-8 h-8 rounded-btn border border-border flex items-center justify-center text-muted-foreground hover:text-destructive hover:border-destructive/40 hover:bg-destructive/5 transition-colors"
                            title="Delete link"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Social Link"
        description={`Are you sure you want to delete the ${deleteTarget?.label || 'social'} link?`}
        confirmText="Delete Link"
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
