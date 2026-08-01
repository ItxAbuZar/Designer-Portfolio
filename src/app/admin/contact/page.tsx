import React from 'react';
import type { Metadata } from 'next';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { ContactCMS } from '@/components/admin/ContactCMS';

export const metadata: Metadata = {
  title: 'Manage Contact Form',
};
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function AdminContactPage() {
  const [fieldsRes, optionsRes] = await Promise.all([
    supabaseAdmin.from('contact_fields').select('*').order('sort_order', { ascending: true }),
    supabaseAdmin.from('contact_options').select('*').order('sort_order', { ascending: true }),
  ]);

  return (
    <ContactCMS
      initialFields={fieldsRes.data || []}
      initialOptions={optionsRes.data || []}
    />
  );
}
