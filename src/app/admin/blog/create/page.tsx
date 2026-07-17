import React from 'react';
import type { Metadata } from 'next';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { BlogForm } from '@/components/admin/BlogForm';

export const metadata: Metadata = {
  title: 'Create Blog Post',
};

export default async function CreateBlogPage() {
  // Fetch existing categories to populate dropdown
  const { data: categoriesData } = await supabaseAdmin
    .from('blog_categories')
    .select('id, name, slug')
    .order('name', { ascending: true });

  const categories = categoriesData || [];

  return <BlogForm categories={categories} />;
}
