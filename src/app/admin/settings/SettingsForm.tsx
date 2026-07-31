'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Save, Loader2, Globe, Mail, Image, Plus, Trash2, Sliders, Upload, User, LayoutGrid } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

interface Slide {
  id: string;
  image_url: string;
  title: string;
  subtitle: string;
  is_active: boolean;
  opacity?: number;
}

interface PersonImage {
  image_url: string;
  cut_style: 'polygon' | 'angled' | 'hexagon' | 'circle' | 'diamond' | 'squircleNotch' | 'squircle' | 'organicBlob' | 'smoothBadge';
  location_badge?: string;
}

const CUT_STYLES = [
  { id: 'polygon', label: 'Asymmetric Sharp Cuts', previewClass: '[clip-path:polygon(10%_0%,100%_5%,90%_95%,0%_90%)]' },
  { id: 'angled', label: 'Angled Diagonal', previewClass: '[clip-path:polygon(0%_15%,100%_0%,100%_85%,0%_100%)]' },
  { id: 'hexagon', label: 'Hexagon Geometry', previewClass: '[clip-path:polygon(25%_0%,75%_0%,100%_50%,75%_100%,25%_100%,0%_50%)]' },
  { id: 'diamond', label: 'Minimal Diamond', previewClass: '[clip-path:polygon(50%_0%,100%_50%,50%_100%,0%_50%)]' },
  { id: 'circle', label: 'Perfect Circle', previewClass: 'rounded-full' },
  { id: 'squircleNotch', label: 'Squircle with Notch (Indicator)', previewClass: 'mask-squircle-notch' },
  { id: 'squircle', label: 'Premium Squircle', previewClass: 'mask-squircle' },
  { id: 'organicBlob', label: 'Organic Soft Blob', previewClass: 'mask-blob' },
  { id: 'smoothBadge', label: 'Smooth Star Badge', previewClass: 'mask-badge' },
];

export function SettingsForm({
  initialSeo,
  initialContact,
  initialCarousel,
  initialPersonImage,
}: {
  initialSeo: any;
  initialContact: any;
  initialCarousel: Slide[];
  initialPersonImage: PersonImage;
}) {
  const router = useRouter();
  
  const [seo, setSeo] = useState({
    title: initialSeo?.title || '',
    description: initialSeo?.description || '',
  });

  const [contact, setContact] = useState({
    email: initialContact?.email || '',
    phone: initialContact?.phone || '',
    address: initialContact?.address || '',
  });

  const [carousel, setCarousel] = useState<Slide[]>(initialCarousel || []);
  const [personImage, setPersonImage] = useState<PersonImage>({
    image_url: initialPersonImage?.image_url || '',
    cut_style: initialPersonImage?.cut_style || 'polygon',
    location_badge: initialPersonImage?.location_badge || 'Dubai, UAE',
  });

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  
  const [uploadingSlideId, setUploadingSlideId] = useState<string | null>(null);
  const [uploadingPerson, setUploadingPerson] = useState(false);

  const handleFileUpload = async (file: File, folder: string): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('bucket', 'project-images');
    formData.append('folder', folder);

    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      body: formData,
    });

    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'Failed to upload file');
    return json.url;
  };

  const handlePersonImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPerson(true);
    setError(null);
    try {
      const publicUrl = await handleFileUpload(file, 'profile');
      setPersonImage(prev => ({ ...prev, image_url: publicUrl }));
    } catch (err: any) {
      setError(err.message || 'Failed to upload profile picture.');
    } finally {
      setUploadingPerson(false);
    }
  };

  const handleSlideImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, slideId: string) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingSlideId(slideId);
    setError(null);
    try {
      const publicUrl = await handleFileUpload(file, 'carousel');
      setCarousel(prev =>
        prev.map(slide => (slide.id === slideId ? { ...slide, image_url: publicUrl } : slide))
      );
    } catch (err: any) {
      setError(err.message || 'Failed to upload slide image.');
    } finally {
      setUploadingSlideId(null);
    }
  };

  const addSlide = () => {
    const newSlide: Slide = {
      id: `slide-${Date.now()}`,
      image_url: '',
      title: '',
      subtitle: '',
      is_active: true,
      opacity: 70,
    };
    setCarousel(prev => [...prev, newSlide]);
  };

  const deleteSlide = (id: string) => {
    setCarousel(prev => prev.filter(slide => slide.id !== id));
  };

  const updateSlideField = (id: string, field: keyof Slide, value: any) => {
    setCarousel(prev =>
      prev.map(slide => (slide.id === id ? { ...slide, [field]: value } : slide))
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    setSuccess(false);

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          seo,
          contact,
          hero_carousel: carousel,
          hero_person_image: personImage,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || 'Failed to save settings');
      setSuccess(true);
      router.refresh();
    } catch (err: any) {
      setError(err.message || String(err));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="grid lg:grid-cols-[1fr_320px] gap-8 items-start">
      <div className="space-y-6">
        
        {/* Carousel Slides Section */}
        <div className="bg-card border border-border rounded-card p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-3">
              <Sliders className="w-5 h-5 text-accent" />
              <h2 className="text-base font-display font-semibold text-foreground">Homepage Hero Carousel</h2>
            </div>
            <button
              type="button"
              onClick={addSlide}
              className="inline-flex items-center gap-1.5 h-8 px-3 bg-accent/10 hover:bg-accent/20 text-accent text-xs font-semibold rounded-btn transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Slide
            </button>
          </div>

          {carousel.length === 0 ? (
            <div className="text-center py-10 border-2 border-dashed border-border rounded-btn">
              <p className="text-sm text-muted-foreground">No slides configured. Default static hero will be shown.</p>
              <button
                type="button"
                onClick={addSlide}
                className="mt-3 inline-flex items-center gap-1.5 h-9 px-4 bg-primary text-primary-foreground text-xs font-medium rounded-btn hover:bg-primary/90 transition-colors"
              >
                Create First Slide
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {carousel.map((slide, index) => (
                <div key={slide.id} className="p-5 border border-border rounded-card bg-secondary/20 relative space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-accent uppercase tracking-wider">Slide #{index + 1}</span>
                    <button
                      type="button"
                      onClick={() => deleteSlide(slide.id)}
                      className="text-muted-foreground hover:text-destructive transition-colors p-1"
                      title="Delete slide"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid sm:grid-cols-[120px_1fr] gap-4">
                    {/* Slide Image preview/upload */}
                    <div className="space-y-2">
                      <label className="block text-xs font-medium text-muted-foreground">Slide Image</label>
                      {slide.image_url ? (
                        <div className="relative aspect-[4/3] rounded-btn overflow-hidden border border-border bg-black/20">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={slide.image_url}
                            alt="Slide Preview"
                            className="w-full h-full object-cover"
                            style={{ opacity: (slide.opacity ?? 70) / 100 }}
                          />
                          {uploadingSlideId === slide.id ? (
                            <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-white text-[10px] font-semibold">
                              <Loader2 className="w-4 h-4 animate-spin text-white mb-1" />
                              Uploading...
                            </div>
                          ) : (
                            <label className="absolute inset-0 bg-black/55 opacity-0 hover:opacity-100 flex items-center justify-center cursor-pointer text-white text-[10px] font-semibold transition-opacity">
                              Change Image
                              <input
                                type="file"
                                accept="image/*"
                                onChange={e => handleSlideImageUpload(e, slide.id)}
                                className="hidden"
                              />
                            </label>
                          )}
                        </div>
                      ) : (
                        <label className="flex flex-col items-center justify-center gap-1.5 aspect-[4/3] border-2 border-dashed border-border rounded-btn cursor-pointer hover:border-accent/40 hover:bg-accent/5 transition-all text-center p-2">
                          {uploadingSlideId === slide.id ? (
                            <Loader2 className="w-4 h-4 animate-spin text-accent" />
                          ) : (
                            <Upload className="w-4 h-4 text-muted-foreground" />
                          )}
                          <span className="text-[10px] text-muted-foreground">Upload Image</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={e => handleSlideImageUpload(e, slide.id)}
                            className="hidden"
                          />
                        </label>
                      )}
                    </div>

                    {/* Inputs */}
                    <div className="space-y-3">
                      <div className="grid sm:grid-cols-2 gap-3">
                        <Field label="Slide Headline">
                          <input
                            value={slide.title}
                            onChange={e => updateSlideField(slide.id, 'title', e.target.value)}
                            className={inputClass}
                            placeholder="Crafting Brands"
                          />
                        </Field>
                        <Field label="Slide Subtitle">
                          <input
                            value={slide.subtitle}
                            onChange={e => updateSlideField(slide.id, 'subtitle', e.target.value)}
                            className={inputClass}
                            placeholder="That speak louder than words."
                          />
                        </Field>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border/50">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id={`active-${slide.id}`}
                            checked={slide.is_active}
                            onChange={e => updateSlideField(slide.id, 'is_active', e.target.checked)}
                            className="w-4 h-4 rounded border-border accent-accent"
                          />
                          <label htmlFor={`active-${slide.id}`} className="text-xs text-foreground font-medium select-none cursor-pointer">
                            Active (visible in carousel)
                          </label>
                        </div>

                        <div className="flex items-center gap-2 bg-background/60 px-3 py-1.5 rounded-btn border border-border">
                          <label htmlFor={`opacity-${slide.id}`} className="text-xs font-semibold text-muted-foreground whitespace-nowrap">
                            Opacity: <span className="text-accent font-bold">{slide.opacity ?? 70}%</span>
                          </label>
                          <input
                            type="range"
                            id={`opacity-${slide.id}`}
                            min="10"
                            max="100"
                            step="5"
                            value={slide.opacity ?? 70}
                            onChange={e => updateSlideField(slide.id, 'opacity', Number(e.target.value))}
                            className="w-24 h-1.5 bg-secondary rounded-lg appearance-none cursor-pointer accent-accent"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Profile Picture & Geometric Cut Customization */}
        <div className="bg-card border border-border rounded-card p-6 space-y-4">
          <div className="flex items-center gap-3 border-b border-border pb-3">
            <User className="w-5 h-5 text-accent" />
            <h2 className="text-base font-display font-semibold text-foreground">Floated Profile Picture & Cuts</h2>
          </div>

          <div className="grid sm:grid-cols-[160px_1fr] gap-6">
            {/* Image display */}
            <div className="space-y-3">
              <span className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Preview Mask</span>
              {personImage.image_url ? (
                <div className="relative aspect-square w-full max-w-[140px] bg-secondary rounded-card overflow-hidden flex items-center justify-center border border-border">
                  <div className={`w-[90%] h-[90%] bg-accent/20 transition-all overflow-hidden ${
                    CUT_STYLES.find(c => c.id === personImage.cut_style)?.previewClass
                  }`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={personImage.image_url} alt="Profile Cut" className="w-full h-full object-cover" />
                  </div>
                  {uploadingPerson ? (
                    <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-white text-xs font-semibold rounded-card">
                      <Loader2 className="w-5 h-5 animate-spin text-white mb-1" />
                      Uploading...
                    </div>
                  ) : (
                    <label className="absolute inset-0 bg-black/60 opacity-0 hover:opacity-100 flex items-center justify-center cursor-pointer text-white text-xs font-semibold transition-opacity rounded-card">
                      Change Photo
                      <input type="file" accept="image/*" onChange={handlePersonImageUpload} className="hidden" />
                    </label>
                  )}
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center gap-2 aspect-square w-full max-w-[140px] border-2 border-dashed border-border rounded-card cursor-pointer hover:border-accent/40 hover:bg-accent/5 transition-all text-center p-4">
                  {uploadingPerson ? (
                    <Loader2 className="w-5 h-5 animate-spin text-accent" />
                  ) : (
                    <Upload className="w-5 h-5 text-muted-foreground" />
                  )}
                  <span className="text-xs text-muted-foreground font-medium">Upload Photo</span>
                  <input type="file" accept="image/*" onChange={handlePersonImageUpload} className="hidden" />
                </label>
              )}
            </div>

            {/* Select cut style */}
            <div className="space-y-4">
              <Field label="Designed Cut Shape Mask">
                <div className="grid sm:grid-cols-2 gap-2">
                  {CUT_STYLES.map(style => (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => setPersonImage(p => ({ ...p, cut_style: style.id as any }))}
                      className={`flex flex-col items-start p-3 border rounded-btn text-left transition-all ${
                        personImage.cut_style === style.id
                          ? 'border-accent bg-accent/5 ring-1 ring-accent'
                          : 'border-border bg-card hover:bg-secondary/40'
                      }`}
                    >
                      <span className="text-xs font-semibold text-foreground capitalize">{style.label}</span>
                    </button>
                  ))}
                </div>
              </Field>

              <Field label="Location Badge Text (e.g. Dubai, UAE)">
                <input
                  type="text"
                  value={personImage.location_badge || ''}
                  onChange={(e) => setPersonImage((p) => ({ ...p, location_badge: e.target.value }))}
                  className={inputClass}
                  placeholder="Dubai, UAE"
                />
              </Field>
            </div>
          </div>
        </div>

        {/* SEO Section */}
        <div className="bg-card border border-border rounded-card p-6 space-y-4">
          <div className="flex items-center gap-3 border-b border-border pb-3">
            <Globe className="w-5 h-5 text-accent" />
            <h2 className="text-base font-display font-semibold text-foreground">Global SEO Defaults</h2>
          </div>
          
          <Field label="Default Site Title">
            <input 
              value={seo.title} 
              onChange={e => setSeo(p => ({ ...p, title: e.target.value }))} 
              className={inputClass} 
              placeholder="Creative Designer Portfolio" 
            />
          </Field>
          <Field label="Default Meta Description">
            <textarea 
              value={seo.description} 
              onChange={e => setSeo(p => ({ ...p, description: e.target.value }))} 
              rows={3} 
              className={`${inputClass} resize-none min-h-[80px]`} 
              placeholder="Enterprise-grade portfolio showcasing..." 
            />
          </Field>
        </div>

        {/* Contact Info Section */}
        <div className="bg-card border border-border rounded-card p-6 space-y-4">
          <div className="flex items-center gap-3 border-b border-border pb-3">
            <Mail className="w-5 h-5 text-accent" />
            <h2 className="text-base font-display font-semibold text-foreground">Public Contact Information</h2>
          </div>
          
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Contact Email">
              <input 
                type="email"
                value={contact.email} 
                onChange={e => setContact(p => ({ ...p, email: e.target.value }))} 
                className={inputClass} 
                placeholder="hello@example.com" 
              />
            </Field>
            <Field label="Contact Phone">
              <input 
                type="text"
                value={contact.phone} 
                onChange={e => setContact(p => ({ ...p, phone: e.target.value }))} 
                className={inputClass} 
                placeholder="+1 (555) 000-0000" 
              />
            </Field>
          </div>
          <Field label="Office / Location">
            <input 
              value={contact.address} 
              onChange={e => setContact(p => ({ ...p, address: e.target.value }))} 
              className={inputClass} 
              placeholder="123 Design Street, Creative City" 
            />
          </Field>
        </div>
      </div>

      {/* Sidebar Actions */}
      <div className="lg:sticky lg:top-6 space-y-4">
        <div className="bg-card border border-border rounded-card p-4 space-y-4">
          <h3 className="text-sm font-display font-semibold text-foreground">Actions</h3>
          {error && <p className="text-destructive text-xs bg-destructive/10 p-2 rounded-btn">{error}</p>}
          {success && <p className="text-green-600 dark:text-green-400 text-xs bg-green-50 dark:bg-green-900/20 p-2 rounded-btn">Settings saved successfully!</p>}
          
          <motion.button 
            type="submit" 
            whileTap={{ scale: 0.97 }} 
            disabled={isSaving} 
            className="w-full h-10 bg-primary text-primary-foreground text-sm font-medium rounded-btn hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} 
            Save Settings
          </motion.button>
        </div>
      </div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5 w-full">
      <label className="text-xs font-semibold text-foreground">{label}</label>
      {children}
    </div>
  );
}

const inputClass = 'w-full h-10 px-3 rounded-btn border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm transition-shadow';
