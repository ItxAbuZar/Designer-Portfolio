import React from 'react';
import type { Metadata } from 'next';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { SocialLinksCMS } from '@/components/admin/SocialLinksCMS';

export const metadata: Metadata = {
  title: 'Manage Social Links',
};
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function AdminSocialLinksPage() {
  const { data, error } = await supabaseAdmin
    .from('social_links')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) {
    console.error('Error fetching social links:', error);
  }

  return <SocialLinksCMS initialLinks={data || []} />;
}
