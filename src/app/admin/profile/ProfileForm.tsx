'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, Loader2, UserCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

interface ProfileData {
  full_name: string;
  headline: string;
  bio: string;
  location: string;
  linkedin_url: string;
  behance_url: string;
  instagram_url: string;
  years_of_experience: number | '';
}

export function ProfileForm({ initial, userId }: { initial: Partial<ProfileData>; userId: string }) {
  const router = useRouter();
  const [data, setData] = useState<ProfileData>({
    full_name: initial.full_name || '',
    headline: initial.headline || '',
    bio: initial.bio || '',
    location: initial.location || '',
    linkedin_url: initial.linkedin_url || '',
    behance_url: initial.behance_url || '',
    instagram_url: initial.instagram_url || '',
    years_of_experience: initial.years_of_experience || '',
  });
  
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setData(p => ({ ...p, [name]: name === 'years_of_experience' ? (value ? parseInt(value) : '') : value }));
    setSuccess(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    setSuccess(false);

    try {
      const { error: err } = await (supabase.from('user_profiles') as any)
        .update({
          full_name: data.full_name,
          headline: data.headline,
          bio: data.bio,
          location: data.location,
          linkedin_url: data.linkedin_url,
          behance_url: data.behance_url,
          instagram_url: data.instagram_url,
          years_of_experience: data.years_of_experience === '' ? null : data.years_of_experience,
        })
        .eq('id', userId);

      if (err) throw err;
      
      setSuccess(true);
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="grid lg:grid-cols-[1fr_280px] gap-8 items-start">
      <div className="space-y-6">
        <div className="bg-card border border-border rounded-card p-6 space-y-4">
          <div className="flex items-center gap-3 border-b border-border pb-3">
            <UserCircle className="w-5 h-5 text-accent" />
            <h2 className="text-base font-display font-semibold text-foreground">Personal Information</h2>
          </div>
          
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Full Name">
              <input name="full_name" value={data.full_name} onChange={handleChange} className={inputClass} placeholder="Jane Doe" />
            </Field>
            <Field label="Headline">
              <input name="headline" value={data.headline} onChange={handleChange} className={inputClass} placeholder="Senior Brand Designer" />
            </Field>
            <Field label="Location">
              <input name="location" value={data.location} onChange={handleChange} className={inputClass} placeholder="New York, NY" />
            </Field>
            <Field label="Years of Experience">
              <input type="number" name="years_of_experience" value={data.years_of_experience} onChange={handleChange} className={inputClass} placeholder="10" min="0" />
            </Field>
          </div>
          
          <Field label="Short Bio">
            <textarea name="bio" value={data.bio} onChange={handleChange} rows={4} className={`${inputClass} resize-none min-h-[100px]`} placeholder="A brief description about yourself..." />
          </Field>
        </div>

        <div className="bg-card border border-border rounded-card p-6 space-y-4">
          <h2 className="text-base font-display font-semibold text-foreground border-b border-border pb-3">Social Links</h2>
          <div className="space-y-4">
            <Field label="LinkedIn URL">
              <input type="url" name="linkedin_url" value={data.linkedin_url} onChange={handleChange} className={inputClass} placeholder="https://linkedin.com/in/..." />
            </Field>
            <Field label="Behance URL">
              <input type="url" name="behance_url" value={data.behance_url} onChange={handleChange} className={inputClass} placeholder="https://behance.net/..." />
            </Field>
            <Field label="Instagram URL">
              <input type="url" name="instagram_url" value={data.instagram_url} onChange={handleChange} className={inputClass} placeholder="https://instagram.com/..." />
            </Field>
          </div>
        </div>
      </div>

      <div className="lg:sticky lg:top-6 space-y-4">
        <div className="bg-card border border-border rounded-card p-4 space-y-4">
          <h3 className="text-sm font-display font-semibold text-foreground">Actions</h3>
          {error && <p className="text-destructive text-xs bg-destructive/10 p-2 rounded-btn">{error}</p>}
          {success && <p className="text-green-600 dark:text-green-400 text-xs bg-green-50 dark:bg-green-900/20 p-2 rounded-btn">Profile saved successfully!</p>}
          
          <motion.button 
            type="submit" 
            whileTap={{ scale: 0.97 }} 
            disabled={isSaving} 
            className="w-full h-10 bg-primary text-primary-foreground text-sm font-medium rounded-btn hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} 
            Save Changes
          </motion.button>
        </div>
      </div>
    </form>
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
