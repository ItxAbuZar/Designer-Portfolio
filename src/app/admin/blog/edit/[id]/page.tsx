import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { BlogForm } from '@/components/admin/BlogForm';

interface Props {
  params: Promise<{ id: string }>;
}

export const metadata: Metadata = {
  title: 'Edit Blog Post',
};
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function EditBlogPage(props: Props) {
  const params = await props.params;

  // Fetch the article details
  const { data: post, error: postError } = await supabaseAdmin
    .from('blog_posts')
    .select('id, category_id, title, slug, excerpt, content, featured_image, published, published_at, seo_title, seo_description')
    .eq('id', params.id)
    .maybeSingle();

  if (postError || !post) {
    notFound();
  }

  // Fetch categories
  const { data: categoriesData } = await supabaseAdmin
    .from('blog_categories')
    .select('id, name, slug')
    .order('name', { ascending: true });

  const categories = categoriesData || [];

  return (
    <BlogForm
      initialData={{
        id: post.id,
        category_id: post.category_id,
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt || '',
        content: post.content,
        featured_image: post.featured_image || '',
        published: post.published,
        published_at: post.published_at,
        seo_title: post.seo_title || '',
        seo_description: post.seo_description || '',
      }}
      categories={categories}
    />
  );
}
