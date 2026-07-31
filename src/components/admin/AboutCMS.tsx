'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  User,
  Sparkles,
  Target,
  Compass,
  Heart,
  Plus,
  Trash2,
  Save,
  Loader2,
  ExternalLink,
  Award,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { AboutPageContent, AboutValue, AboutStat } from '@/lib/content';

interface AboutCMSProps {
  initialContent: AboutPageContent;
}

type TabType = 'bio' | 'highlights' | 'mission' | 'values' | 'interests';

const inputClass =
  'w-full h-10 px-3 rounded-btn border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-shadow';
const textareaClass =
  'w-full p-3 rounded-btn border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-shadow';

export function AboutCMS({ initialContent }: AboutCMSProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>('bio');
  const [content, setContent] = useState<AboutPageContent>(initialContent);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Input helpers for text fields
  const handleTextChange = (key: keyof AboutPageContent, value: string) => {
    setContent((prev) => ({ ...prev, [key]: value }));
  };

  // Highlights handlers
  const handleAddHighlight = () => {
    setContent((prev) => ({
      ...prev,
      highlights: [...prev.highlights, 'New highlight item'],
    }));
  };

  const handleUpdateHighlight = (index: number, value: string) => {
    setContent((prev) => {
      const next = [...prev.highlights];
      next[index] = value;
      return { ...prev, highlights: next };
    });
  };

  const handleRemoveHighlight = (index: number) => {
    setContent((prev) => ({
      ...prev,
      highlights: prev.highlights.filter((_, i) => i !== index),
    }));
  };

  // Stats handlers
  const handleAddStat = () => {
    setContent((prev) => ({
      ...prev,
      stats: [...prev.stats, { value: '10+', label: 'New Metric' }],
    }));
  };

  const handleUpdateStat = (index: number, field: keyof AboutStat, value: string) => {
    setContent((prev) => {
      const next = [...prev.stats];
      next[index] = { ...next[index], [field]: value };
      return { ...prev, stats: next };
    });
  };

  const handleRemoveStat = (index: number) => {
    setContent((prev) => ({
      ...prev,
      stats: prev.stats.filter((_, i) => i !== index),
    }));
  };

  // Values handlers
  const handleAddValue = () => {
    setContent((prev) => ({
      ...prev,
      values: [
        ...prev.values,
        { label: 'New Value Title', description: 'Brief description of this core principle.' },
      ],
    }));
  };

  const handleUpdateValue = (index: number, field: keyof AboutValue, value: string) => {
    setContent((prev) => {
      const next = [...prev.values];
      next[index] = { ...next[index], [field]: value };
      return { ...prev, values: next };
    });
  };

  const handleRemoveValue = (index: number) => {
    setContent((prev) => ({
      ...prev,
      values: prev.values.filter((_, i) => i !== index),
    }));
  };

  // Interests handlers
  const handleAddInterest = () => {
    setContent((prev) => ({
      ...prev,
      interests: [...prev.interests, 'New Topic'],
    }));
  };

  const handleUpdateInterest = (index: number, value: string) => {
    setContent((prev) => {
      const next = [...prev.interests];
      next[index] = value;
      return { ...prev, interests: next };
    });
  };

  const handleRemoveInterest = (index: number) => {
    setContent((prev) => ({
      ...prev,
      interests: prev.interests.filter((_, i) => i !== index),
    }));
  };

  // Save all content
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch('/api/admin/about', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(content),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save about page content');

      setSuccess('About page updated successfully!');
      router.refresh();
    } catch (err: any) {
      setError(err.message || String(err));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-border pb-4 gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground flex items-center gap-2">
            <User className="w-5 h-5 text-accent" />
            About Page CMS
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your bio, mission, philosophy values, stats, and personal interests.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/experience"
            className="inline-flex items-center gap-1.5 h-10 px-4 border border-border text-foreground font-display font-medium text-sm rounded-btn hover:bg-secondary transition-colors"
          >
            <Award className="w-4 h-4 text-accent" />
            Experience & Tools
          </Link>
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 h-10 px-5 bg-primary text-primary-foreground font-display font-semibold text-sm rounded-btn hover:bg-primary/90 transition-colors disabled:opacity-50 min-w-[120px] justify-center"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {isSaving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {/* Notifications */}
      {error && (
        <div className="p-3 text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-btn">
          {error}
        </div>
      )}
      {success && (
        <div className="p-3 text-sm text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900/30 rounded-btn">
          {success}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap border-b border-border">
        {[
          { id: 'bio', label: 'Hero & Bio', icon: User },
          { id: 'highlights', label: 'Highlights & Stats', icon: Sparkles },
          { id: 'mission', label: 'Mission & Vision', icon: Target },
          { id: 'values', label: 'Philosophy & Values', icon: Compass },
          { id: 'interests', label: 'Interests', icon: Heart },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id as TabType)}
            className={cn(
              'flex items-center gap-2 px-5 py-3 border-b-2 text-sm font-semibold transition-all duration-200',
              activeTab === id
                ? 'border-primary text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            )}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Tab 1: Hero & Bio */}
      {activeTab === 'bio' && (
        <div className="bg-card border border-border rounded-card p-6 space-y-5">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-foreground">Headline Title *</label>
            <input
              type="text"
              required
              value={content.title}
              onChange={(e) => handleTextChange('title', e.target.value)}
              placeholder="e.g. Designing brands that feel unmistakably premium."
              className={inputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-foreground">Primary Intro / Bio *</label>
            <textarea
              required
              rows={4}
              value={content.subtitle}
              onChange={(e) => handleTextChange('subtitle', e.target.value)}
              placeholder="Main introduction paragraph..."
              className={textareaClass}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-foreground">Secondary Bio Paragraph</label>
            <textarea
              rows={3}
              value={content.bio_secondary}
              onChange={(e) => handleTextChange('bio_secondary', e.target.value)}
              placeholder="Background experience, client locations, or career summary..."
              className={textareaClass}
            />
          </div>
        </div>
      )}

      {/* Tab 2: Highlights & Stats */}
      {activeTab === 'highlights' && (
        <div className="space-y-6">
          {/* What I Bring Highlights */}
          <div className="bg-card border border-border rounded-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <h3 className="font-display font-bold text-base text-foreground">What I Bring Highlights</h3>
                <p className="text-xs text-muted-foreground">Bullet points displayed in the hero card.</p>
              </div>
              <button
                type="button"
                onClick={handleAddHighlight}
                className="inline-flex items-center gap-1.5 h-8 px-3 bg-secondary text-foreground text-xs font-semibold rounded-btn hover:bg-secondary/80 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Highlight
              </button>
            </div>

            <div className="space-y-3">
              {content.highlights.map((item, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <span className="text-xs text-accent font-bold">•</span>
                  <input
                    type="text"
                    value={item}
                    onChange={(e) => handleUpdateHighlight(idx, e.target.value)}
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveHighlight(idx)}
                    className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-btn transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Stat Counters */}
          <div className="bg-card border border-border rounded-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <h3 className="font-display font-bold text-base text-foreground">Statistic Counters</h3>
                <p className="text-xs text-muted-foreground">Numerical callouts (e.g. 50+ Projects, 5+ Years).</p>
              </div>
              <button
                type="button"
                onClick={handleAddStat}
                className="inline-flex items-center gap-1.5 h-8 px-3 bg-secondary text-foreground text-xs font-semibold rounded-btn hover:bg-secondary/80 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Stat Counter
              </button>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {content.stats.map((stat, idx) => (
                <div key={idx} className="p-4 border border-border bg-background rounded-card space-y-3 relative group">
                  <button
                    type="button"
                    onClick={() => handleRemoveStat(idx)}
                    className="absolute top-2 right-2 p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-btn transition-colors"
                    title="Remove stat"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-muted-foreground uppercase">Number / Value</label>
                    <input
                      type="text"
                      value={stat.value}
                      onChange={(e) => handleUpdateStat(idx, 'value', e.target.value)}
                      placeholder="e.g. 50+"
                      className={inputClass}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-muted-foreground uppercase">Label</label>
                    <input
                      type="text"
                      value={stat.label}
                      onChange={(e) => handleUpdateStat(idx, 'label', e.target.value)}
                      placeholder="e.g. Projects"
                      className={inputClass}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Mission & Vision */}
      {activeTab === 'mission' && (
        <div className="bg-card border border-border rounded-card p-6 space-y-5">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-foreground">Mission Statement *</label>
            <textarea
              required
              rows={4}
              value={content.mission}
              onChange={(e) => handleTextChange('mission', e.target.value)}
              placeholder="What drives your agency or work..."
              className={textareaClass}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-foreground">Vision Statement *</label>
            <textarea
              required
              rows={4}
              value={content.vision}
              onChange={(e) => handleTextChange('vision', e.target.value)}
              placeholder="Long term impact and aspirations..."
              className={textareaClass}
            />
          </div>
        </div>
      )}

      {/* Tab 4: Philosophy & Values */}
      {activeTab === 'values' && (
        <div className="bg-card border border-border rounded-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div>
              <h3 className="font-display font-bold text-base text-foreground">Design Philosophy & Core Values</h3>
              <p className="text-xs text-muted-foreground">Guiding principles for your creative approach.</p>
            </div>
            <button
              type="button"
              onClick={handleAddValue}
              className="inline-flex items-center gap-1.5 h-8 px-3 bg-secondary text-foreground text-xs font-semibold rounded-btn hover:bg-secondary/80 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Value
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {content.values.map((val, idx) => (
              <div key={idx} className="p-4 border border-border bg-background rounded-card space-y-3 relative group">
                <button
                  type="button"
                  onClick={() => handleRemoveValue(idx)}
                  className="absolute top-2 right-2 p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-btn transition-colors"
                  title="Remove value"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-muted-foreground uppercase">Principle Title</label>
                  <input
                    type="text"
                    value={val.label}
                    onChange={(e) => handleUpdateValue(idx, 'label', e.target.value)}
                    placeholder="e.g. Clarity over clutter"
                    className={inputClass}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-muted-foreground uppercase">Description</label>
                  <textarea
                    rows={3}
                    value={val.description}
                    onChange={(e) => handleUpdateValue(idx, 'description', e.target.value)}
                    placeholder="Detailed explanation..."
                    className={textareaClass}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 5: Personal Interests */}
      {activeTab === 'interests' && (
        <div className="bg-card border border-border rounded-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div>
              <h3 className="font-display font-bold text-base text-foreground">Personal Interests & Passions</h3>
              <p className="text-xs text-muted-foreground">Topic pills shown at the bottom of the About page.</p>
            </div>
            <button
              type="button"
              onClick={handleAddInterest}
              className="inline-flex items-center gap-1.5 h-8 px-3 bg-secondary text-foreground text-xs font-semibold rounded-btn hover:bg-secondary/80 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Interest Pill
            </button>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            {content.interests.map((interest, idx) => (
              <div key={idx} className="flex items-center gap-2 bg-background border border-border rounded-full px-3 py-1.5">
                <input
                  type="text"
                  value={interest}
                  onChange={(e) => handleUpdateInterest(idx, e.target.value)}
                  className="bg-transparent border-none text-xs font-medium text-foreground focus:outline-none w-32"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveInterest(idx)}
                  className="text-muted-foreground hover:text-destructive transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </form>
  );
}
