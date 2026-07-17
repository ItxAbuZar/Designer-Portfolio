'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Save, Loader2, Star } from 'lucide-react';
import { cn } from '@/utils/cn';
import { supabase } from '@/lib/supabase/client';

interface TestimonialFormData {
  client_name: string;
  client_company: string;
  client_title: string;
  rating: number;
  content: string;
  status: 'draft' | 'published' | 'archived';
  is_featured: boolean;
}

const defaultData: TestimonialFormData = {
  client_name: '', client_company: '', client_title: '', rating: 5,
  content: '', status: 'draft', is_featured: false,
};

export function TestimonialForm({ initial, testimonialId }: { initial?: Partial<TestimonialFormData>; testimonialId?: string }) {
  const router = useRouter();
  const [data, setData] = useState<TestimonialFormData>({ ...defaultData, ...initial });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = type === 'checkbox' ? (e.target as HTMLInputElement).checked : undefined;
    setData((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSave = async (status?: 'draft' | 'published') => {
    setIsSaving(true);
    setError(null);
    const payload = { ...data, status: status ?? data.status };

    try {
      if (testimonialId) {
        const res = await fetch('/api/admin/testimonials', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: testimonialId, payload }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json?.error || 'Failed to update testimonial');
      } else {
        const res = await fetch('/api/admin/testimonials', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json?.error || 'Failed to create testimonial');
      }

      router.push('/admin/testimonials');
      router.refresh();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-[1fr_280px] gap-8 items-start">
      <div className="space-y-6">
        <div className="bg-card border border-border rounded-card p-6 space-y-4">
          <h2 className="text-base font-display font-semibold text-foreground border-b border-border pb-3">Testimonial Details</h2>
          
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Client Name *">
              <input name="client_name" value={data.client_name} onChange={handleChange} required className={inputClass} placeholder="Jane Doe" />
            </Field>
            <Field label="Client Company">
              <input name="client_company" value={data.client_company} onChange={handleChange} className={inputClass} placeholder="Acme Corp" />
            </Field>
          </div>
          
          <Field label="Client Role / Job Title">
            <input name="client_title" value={data.client_title} onChange={handleChange} className={inputClass} placeholder="CEO" />
          </Field>

          <Field label="Review Content *">
            <textarea name="content" value={data.content} onChange={handleChange} required rows={5} className={`${inputClass} resize-none min-h-[120px]`} placeholder="What did they say?" />
          </Field>

          <Field label="Star Rating">
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button key={star} type="button" onClick={() => setData(p => ({ ...p, rating: star }))}
                  className="p-1 focus:outline-none focus:ring-2 focus:ring-ring rounded-full transition-transform hover:scale-110">
                  <Star className={cn('w-6 h-6', star <= data.rating ? 'text-amber-400' : 'text-border')} fill={star <= data.rating ? 'currentColor' : 'none'} />
                </button>
              ))}
              <span className="text-sm font-medium text-muted-foreground ml-2">{data.rating} / 5</span>
            </div>
          </Field>
        </div>
      </div>

      <div className="space-y-4 lg:sticky lg:top-6">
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
            <input type="checkbox" id="is_featured" name="is_featured" checked={data.is_featured} onChange={handleChange} className="w-4 h-4 rounded border-border accent-accent" />
            <label htmlFor="is_featured" className="text-sm text-foreground">Feature on homepage</label>
          </div>
          {error && <p className="text-destructive text-xs bg-destructive/10 p-2 rounded-btn">{error}</p>}
          <div className="flex gap-2 pt-1">
            <motion.button whileTap={{ scale: 0.97 }} onClick={() => handleSave('draft')} disabled={isSaving} className="flex-1 h-9 border border-border text-sm font-medium rounded-btn hover:bg-secondary transition-colors disabled:opacity-60">
              Save Draft
            </motion.button>
            <motion.button whileTap={{ scale: 0.97 }} onClick={() => handleSave('published')} disabled={isSaving} className="flex-1 h-9 bg-primary text-primary-foreground text-sm font-medium rounded-btn hover:bg-primary/90 transition-colors flex items-center justify-center gap-1 disabled:opacity-60">
              {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />} Publish
            </motion.button>
          </div>
        </div>
      </div>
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
