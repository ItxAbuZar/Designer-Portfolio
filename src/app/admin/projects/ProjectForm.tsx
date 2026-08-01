'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Save, Loader2, Upload, X, ExternalLink, Trash2 } from 'lucide-react';
import { normalizeImageUrl } from '@/lib/content';

const CATEGORIES = [
  'Brand Identity', 'Logo Design', 'Packaging', 'UI/UX', 'Print', 'Social Media', 'Other',
];

interface GalleryItem {
  id?: string;
  image_url: string;
  caption?: string;
  alt_text?: string;
}

interface ProjectFormData {
  title: string;
  slug: string;
  short_description: string;
  description: string;
  category: string;
  status: 'draft' | 'published' | 'archived';
  is_featured: boolean;
  client_name: string;
  client_industry: string;
  project_year: string;
  duration: string;
  challenge: string;
  process: string;
  solution: string;
  outcome: string;
  cover_image_url: string;
  seo_title: string;
  seo_description: string;
}

const defaultData: ProjectFormData = {
  title: '', slug: '', short_description: '', description: '', category: '',
  status: 'published', is_featured: false, client_name: '', client_industry: '',
  project_year: '', duration: '', challenge: '', process: '', solution: '', outcome: '',
  cover_image_url: '', seo_title: '', seo_description: '',
};

export function ProjectForm({
  initial,
  initialGallery = [],
  projectId,
}: {
  initial?: Partial<ProjectFormData>;
  initialGallery?: GalleryItem[];
  projectId?: string;
}) {
  const router = useRouter();
  const [data, setData] = useState<ProjectFormData>({ ...defaultData, ...initial });
  const [gallery, setGallery] = useState<GalleryItem[]>(initialGallery);
  const [isSaving, setIsSaving] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [galleryUploading, setGalleryUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = type === 'checkbox' ? (e.target as HTMLInputElement).checked : undefined;
    setData((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    // Auto-generate slug from title
    if (name === 'title' && !projectId) {
      setData((prev) => ({
        ...prev,
        title: value,
        slug: value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      }));
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('bucket', 'project-images');
      formData.append('folder', 'covers');

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to upload image');
      const rawUrl = json.url || json.image_url || json.src || '';
      const normalized = normalizeImageUrl(rawUrl);
      setData((prev) => ({ ...prev, cover_image_url: normalized }));
    } catch (err: any) {
      setError(err.message || String(err));
    } finally {
      setImageUploading(false);
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setGalleryUploading(true);
    setError(null);
    try {
      const uploaded: GalleryItem[] = [];
      for (let i = 0; i < files.length; i++) {
        const formData = new FormData();
        formData.append('file', files[i]);
        formData.append('bucket', 'project-images');
        formData.append('folder', 'gallery');

        const res = await fetch('/api/admin/upload', {
          method: 'POST',
          body: formData,
        });

        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Failed to upload detail image');
        const rawUrl = json.url || json.image_url || json.src || '';
        const normalized = normalizeImageUrl(rawUrl);
        if (normalized) {
          uploaded.push({ image_url: normalized, caption: '' });
        }
      }
      setGallery((prev) => [...prev, ...uploaded]);
    } catch (err: any) {
      setError(err.message || String(err));
    } finally {
      setGalleryUploading(false);
    }
  };

  const handleRemoveGalleryItem = (index: number) => {
    setGallery((prev) => prev.filter((_, i) => i !== index));
  };

  const handleGalleryCaptionChange = (index: number, caption: string) => {
    setGallery((prev) =>
      prev.map((item, i) => (i === index ? { ...item, caption } : item))
    );
  };

  const handleSave = async (status?: 'draft' | 'published') => {
    setIsSaving(true);
    setError(null);
    const sanitizedSlug = data.slug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const payload = {
      ...data,
      gallery,
      slug: sanitizedSlug || data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      status: status ?? data.status,
      project_year: data.project_year ? parseInt(data.project_year) : null
    };
    try {
      if (projectId) {
        const res = await fetch('/api/admin/projects', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: projectId, payload }),
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || 'Failed to update project');
        }
      } else {
        const res = await fetch('/api/admin/projects', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || 'Failed to create project');
        }
      }
      router.push('/admin/projects');
      router.refresh();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-[1fr_280px] gap-8 items-start">
      {/* Main form */}
      <div className="space-y-6">
        {/* Basic Info */}
        <Section title="Basic Information">
          <Field label="Project Title *">
            <input name="title" value={data.title} onChange={handleChange} required
              className={inputClass} placeholder="Brand Identity for XYZ Corp" />
          </Field>
          <Field label="URL Slug">
            <input name="slug" value={data.slug} onChange={handleChange}
              className={inputClass} placeholder="brand-identity-xyz-corp" />
          </Field>
          <Field label="Short Description (shown on cards)">
            <input name="short_description" value={data.short_description} onChange={handleChange}
              className={inputClass} placeholder="A brief one-line description" />
          </Field>
          <Field label="Full Description">
            <textarea name="description" value={data.description} onChange={handleChange} rows={4}
              className={`${inputClass} resize-none min-h-[100px]`} placeholder="Detailed project overview…" />
          </Field>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Category">
              <select name="category" value={data.category} onChange={handleChange} className={inputClass}>
                <option value="">Select category…</option>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Project Year">
              <input name="project_year" type="number" value={data.project_year} onChange={handleChange}
                className={inputClass} placeholder="2024" />
            </Field>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Client Name">
              <input name="client_name" value={data.client_name} onChange={handleChange}
                className={inputClass} placeholder="XYZ Corp" />
            </Field>
            <Field label="Client Industry">
              <input name="client_industry" value={data.client_industry} onChange={handleChange}
                className={inputClass} placeholder="Technology" />
            </Field>
          </div>
          <Field label="Duration">
            <input name="duration" value={data.duration} onChange={handleChange}
              className={inputClass} placeholder="4 weeks" />
          </Field>
        </Section>

        {/* Project Detail Images & Gallery */}
        <Section title="Project Detail Images & Gallery">
          <p className="text-xs text-muted-foreground">
            The main <strong>Cover Image</strong> (uploaded in the right sidebar) is displayed on cards across the homepage and portfolio. 
            Upload multiple detail images below to display on the project detail page when visitors click the card.
          </p>

          <div className="space-y-4 pt-2">
            <label className="flex flex-col items-center justify-center gap-2 h-28 border-2 border-dashed border-border rounded-card cursor-pointer hover:border-accent/50 hover:bg-accent/5 transition-all text-center p-4">
              {galleryUploading ? (
                <div className="flex items-center gap-2 text-accent text-xs font-semibold">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Compressing & uploading images...
                </div>
              ) : (
                <>
                  <Upload className="w-5 h-5 text-muted-foreground" />
                  <span className="text-sm font-medium text-foreground">Click to upload detail images</span>
                  <span className="text-xs text-muted-foreground">Select one or multiple high-resolution photos (auto-compressed into lightweight KB)</span>
                </>
              )}
              <input type="file" accept="image/*" multiple onChange={handleGalleryUpload} className="hidden" disabled={galleryUploading} />
            </label>

            {gallery.length > 0 && (
              <div className="space-y-4 pt-2">
                {gallery.map((item, index) => (
                  <div key={index} className="border border-border rounded-card p-4 bg-secondary/20 grid grid-cols-1 sm:grid-cols-[1fr_160px] gap-4 items-center relative">
                    {/* Left side: Caption & Buttons */}
                    <div className="space-y-3">
                      <label className="text-xs font-semibold text-foreground">
                        Image #{index + 1} Caption
                      </label>
                      <input
                        type="text"
                        placeholder="Enter caption describing this image..."
                        value={item.caption || ''}
                        onChange={(e) => handleGalleryCaptionChange(index, e.target.value)}
                        className="w-full h-9 px-3 text-xs rounded-btn border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                      />
                      <div className="flex items-center gap-2">
                        {normalizeImageUrl(item.image_url || (item as any).url || (item as any).src) && (
                          <a
                            href={normalizeImageUrl(item.image_url || (item as any).url || (item as any).src)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-accent/10 hover:bg-accent text-accent hover:text-white text-xs font-medium rounded-btn transition-colors"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            Open Image
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveGalleryItem(index)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 border border-destructive/30 text-destructive hover:bg-destructive hover:text-white text-xs font-medium rounded-btn transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove
                        </button>
                      </div>
                    </div>

                    {/* Right side: Image thumbnail */}
                    <div className="relative aspect-[4/3] rounded-btn overflow-hidden border border-border bg-black/10 flex items-center justify-center">
                      {normalizeImageUrl(item.image_url || (item as any).url || (item as any).src) ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={normalizeImageUrl(item.image_url || (item as any).url || (item as any).src)}
                          alt={`Detail ${index + 1}`}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            const img = e.currentTarget;
                            if (!img.dataset.retried) {
                              img.dataset.retried = 'true';
                              const match = img.src.match(/project-images\/.+/);
                              if (match) {
                                img.src = `/api/media/${match[0]}`;
                              }
                            }
                          }}
                        />
                      ) : (
                        <span className="text-xs text-muted-foreground">No image URL</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Section>

        {/* Case Study */}
        <Section title="Case Study Content">
          {(['challenge', 'process', 'solution', 'outcome'] as const).map((field) => (
            <Field key={field} label={field.charAt(0).toUpperCase() + field.slice(1)}>
              <textarea name={field} value={data[field]} onChange={handleChange} rows={4}
                className={`${inputClass} resize-none min-h-[100px]`}
                placeholder={`Describe the ${field}…`} />
            </Field>
          ))}
        </Section>

        {/* SEO */}
        <Section title="SEO & Metadata">
          <Field label="SEO Title">
            <input name="seo_title" value={data.seo_title} onChange={handleChange}
              className={inputClass} placeholder="Custom page title for search engines" />
          </Field>
          <Field label="SEO Description">
            <textarea name="seo_description" value={data.seo_description} onChange={handleChange} rows={3}
              className={`${inputClass} resize-none`} placeholder="Meta description (max 160 chars)" />
          </Field>
        </Section>
      </div>

      {/* Sidebar */}
      <div className="space-y-4 lg:sticky lg:top-6">
        {/* Publish card */}
        <div className="bg-card border border-border rounded-card p-4 space-y-3">
          <h3 className="text-sm font-display font-semibold text-foreground">Publish</h3>
          <Field label="Status">
            <select name="status" value={data.status} onChange={handleChange} className={inputClass}>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </Field>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="is_featured" name="is_featured"
              checked={data.is_featured} onChange={handleChange}
              className="w-4 h-4 rounded border-border accent-accent" />
            <label htmlFor="is_featured" className="text-sm text-foreground">Feature on homepage</label>
          </div>
          {error && <p className="text-destructive text-xs bg-destructive/10 p-2 rounded-btn">{error}</p>}
          <div className="flex gap-2 pt-1">
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => handleSave('draft')}
              disabled={isSaving}
              className="flex-1 h-9 border border-border text-sm font-medium rounded-btn hover:bg-secondary transition-colors disabled:opacity-60 flex items-center justify-center gap-1.5"
            >
              {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Save Draft
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => handleSave('published')}
              disabled={isSaving}
              className="flex-1 h-9 bg-primary text-primary-foreground text-sm font-medium rounded-btn hover:bg-primary/90 transition-colors flex items-center justify-center gap-1 disabled:opacity-60"
            >
              {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              Publish
            </motion.button>
          </div>
        </div>

        {/* Cover image */}
        <div className="bg-card border border-border rounded-card p-4 space-y-3">
          <h3 className="text-sm font-display font-semibold text-foreground">Cover Image</h3>
          {normalizeImageUrl(data.cover_image_url) ? (
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={normalizeImageUrl(data.cover_image_url)}
                alt="Cover"
                className="w-full aspect-[4/3] object-cover rounded-btn"
                onError={(e) => {
                  const img = e.currentTarget;
                  if (!img.dataset.retried) {
                    img.dataset.retried = 'true';
                    const match = img.src.match(/project-images\/.+/);
                    if (match) {
                      img.src = `/api/media/${match[0]}`;
                    }
                  }
                }}
              />
              <button
                onClick={() => setData((p) => ({ ...p, cover_image_url: '' }))}
                className="absolute top-2 right-2 w-6 h-6 rounded-full bg-background/80 flex items-center justify-center text-foreground hover:bg-destructive hover:text-destructive-foreground transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center gap-2 h-32 border-2 border-dashed border-border rounded-btn cursor-pointer hover:border-accent/50 hover:bg-accent/5 transition-all">
              {imageUploading ? (
                <Loader2 className="w-5 h-5 text-accent animate-spin" />
              ) : (
                <Upload className="w-5 h-5 text-muted-foreground" />
              )}
              <span className="text-xs text-muted-foreground">
                {imageUploading ? 'Uploading…' : 'Click to upload cover image'}
              </span>
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>
          )}
          <p className="text-xs text-muted-foreground">Recommended: 1200×900px or 4:3 ratio</p>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-card border border-border rounded-card p-6 space-y-4">
      <h2 className="text-base font-display font-semibold text-foreground border-b border-border pb-3">{title}</h2>
      {children}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium text-foreground">{label}</label>
      {children}
    </div>
  );
}

const inputClass = 'w-full h-10 px-3 rounded-btn border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm transition-shadow';
