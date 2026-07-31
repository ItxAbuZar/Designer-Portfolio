'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Save, Loader2, Plus, Trash2, GripVertical } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';

interface FAQ {
  id: string;
  question: string;
  answer: string;
}

interface ServiceFormData {
  title: string;
  slug: string;
  description: string;
  status: 'draft' | 'published' | 'archived';
  is_featured: boolean;
  icon: string;
}

const defaultData: ServiceFormData = {
  title: '', slug: '', description: '',
  status: 'published', is_featured: false, icon: 'Sparkles',
};

const PRESET_ICONS = [
  'Sparkles', 'Wand2', 'Layout', 'Palette', 'Briefcase', 'Layers', 'Compass', 'Code2', 'Smartphone', 'Box', 'PenTool', 'Monitor',
];

export function ServiceForm({ initial, serviceId, initialFaqs = [] }: { initial?: Partial<ServiceFormData>; serviceId?: string; initialFaqs?: FAQ[] }) {
  const router = useRouter();
  const [data, setData] = useState<ServiceFormData>({ ...defaultData, ...initial });
  const [faqs, setFaqs] = useState<FAQ[]>(initialFaqs);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = type === 'checkbox' ? (e.target as HTMLInputElement).checked : undefined;
    setData((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    
    if (name === 'title' && !serviceId) {
      setData((prev) => ({
        ...prev,
        title: value,
        slug: value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      }));
    }
  };

  const handleFaqAdd = () => setFaqs(p => [...p, { id: crypto.randomUUID(), question: '', answer: '' }]);
  const handleFaqUpdate = (id: string, field: 'question'|'answer', val: string) => {
    setFaqs(p => p.map(f => f.id === id ? { ...f, [field]: val } : f));
  };
  const handleFaqRemove = (id: string) => setFaqs(p => p.filter(f => f.id !== id));

  const handleSave = async (status?: 'draft' | 'published') => {
    setIsSaving(true);
    setError(null);
    const payload = { ...data, status: status ?? data.status };
    let newServiceId = serviceId;

    try {
      if (newServiceId) {
        const res = await fetch('/api/admin/services', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: newServiceId, payload }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json?.error || 'Failed to update service');
      } else {
        const res = await fetch('/api/admin/services', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json?.error || 'Failed to create service');
        newServiceId = json?.data?.id;
      }

      // Save FAQs via service endpoint (faqs included on create/update)
      if (newServiceId) {
        const faqPayloads = faqs.map((f, idx) => ({ service_id: newServiceId, question: f.question, answer: f.answer, sort_order: idx }));
        // Delete existing and insert new
        await fetch('/api/admin/services', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: newServiceId, payload: { _manageFaqs: true, faqs: faqPayloads } }),
        });
      }

      router.push('/admin/services');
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
        <Section title="Basic Information">
          <Field label="Service Name *">
            <input name="title" value={data.title} onChange={handleChange} required className={inputClass} placeholder="e.g. Brand Identity" />
          </Field>
          <Field label="URL Slug">
            <input name="slug" value={data.slug} onChange={handleChange} className={inputClass} />
          </Field>
          <Field label="Full Description">
            <textarea name="description" value={data.description} onChange={handleChange} rows={4} className={`${inputClass} resize-none min-h-[100px]`} />
          </Field>
          <Field label="Icon Name (Lucide Icon)">
            <input name="icon" value={data.icon} onChange={handleChange} className={inputClass} placeholder="e.g. Layout, Palette, Sparkles, Wand2" />
            <div className="flex flex-wrap gap-2 pt-2">
              <span className="text-xs text-muted-foreground self-center mr-1">Quick Select:</span>
              {PRESET_ICONS.map((ic) => (
                <button
                  key={ic}
                  type="button"
                  onClick={() => setData((p) => ({ ...p, icon: ic }))}
                  className={`px-2.5 py-1 text-xs rounded-btn border transition-colors ${
                    data.icon === ic
                      ? 'bg-accent text-white border-accent font-bold'
                      : 'bg-secondary text-muted-foreground border-border hover:text-foreground'
                  }`}
                >
                  {ic}
                </button>
              ))}
            </div>
          </Field>
        </Section>

        <Section title="Frequently Asked Questions">
          <div className="space-y-4">
            <AnimatePresence initial={false}>
              {faqs.map((faq, i) => (
                <motion.div key={faq.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-secondary/30 border border-border p-4 rounded-card relative group">
                  <button onClick={() => handleFaqRemove(faq.id)} className="absolute top-3 right-3 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity">
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <div className="space-y-3 mr-6">
                    <input value={faq.question} onChange={e => handleFaqUpdate(faq.id, 'question', e.target.value)} className={inputClass} placeholder="Question…" />
                    <textarea value={faq.answer} onChange={e => handleFaqUpdate(faq.id, 'answer', e.target.value)} rows={2} className={`${inputClass} resize-none min-h-[60px]`} placeholder="Answer…" />
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            <button onClick={handleFaqAdd} className="h-10 px-4 w-full border border-dashed border-border rounded-btn text-sm font-medium text-muted-foreground hover:text-foreground hover:border-accent/40 transition-colors flex items-center justify-center gap-2">
              <Plus className="w-4 h-4" /> Add FAQ
            </button>
          </div>
        </Section>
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
