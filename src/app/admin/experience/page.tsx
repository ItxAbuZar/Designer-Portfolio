import React from 'react';
import type { Metadata } from 'next';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { ExperienceCMS } from '@/components/admin/ExperienceCMS';

export const metadata: Metadata = {
  title: 'Manage Experience',
};
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function AdminExperiencePage() {
  // Query all sections
  const [workRes, eduRes, certRes, skillRes] = await Promise.all([
    supabaseAdmin.from('work_experiences').select('*').order('sort_order', { ascending: true }),
    supabaseAdmin.from('education_items').select('*').order('sort_order', { ascending: true }),
    supabaseAdmin.from('certifications').select('*').order('sort_order', { ascending: true }),
    supabaseAdmin.from('skills').select('*').order('sort_order', { ascending: true }),
  ]);

  const work = workRes.data || [];
  const education = eduRes.data || [];
  const certifications = certRes.data || [];
  const skills = skillRes.data || [];

  return (
    <ExperienceCMS
      initialWork={work}
      initialEducation={education}
      initialCertifications={certifications}
      initialSkills={skills}
    />
  );
}
