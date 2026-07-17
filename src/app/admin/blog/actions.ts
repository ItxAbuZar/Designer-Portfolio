'use server';

import { supabaseAdmin } from '@/lib/supabase/admin';
import { revalidatePath } from 'next/cache';

export async function deleteBlogPost(id: string) {
  try {
    const { error } = await supabaseAdmin
      .from('blog_posts')
      .delete()
      .eq('id', id);

    if (error) {
      return { success: false, error: error.message };
    }

    revalidatePath('/admin/blog');
    revalidatePath('/blog');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function saveBlogPost(data: {
  id?: string;
  category_id: string | null;
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  featured_image?: string;
  published: boolean;
  published_at?: string | null;
  seo_title?: string;
  seo_description?: string;
}) {
  try {
    // Generate safe slug if not provided or empty
    let slug = data.slug.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    if (!slug) {
      slug = data.title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    }

    const payload = {
      category_id: data.category_id || null,
      title: data.title.trim(),
      slug,
      excerpt: data.excerpt?.trim() || null,
      content: data.content,
      featured_image: data.featured_image || null,
      published: data.published,
      published_at: data.published ? (data.published_at ? new Date(data.published_at).toISOString() : new Date().toISOString()) : null,
      seo_title: data.seo_title?.trim() || null,
      seo_description: data.seo_description?.trim() || null,
      updated_at: new Date().toISOString(),
    };

    if (data.id) {
      // Update
      const { error } = await supabaseAdmin
        .from('blog_posts')
        .update(payload)
        .eq('id', data.id);

      if (error) {
        return { success: false, error: error.message };
      }
    } else {
      // Create
      const { error } = await supabaseAdmin
        .from('blog_posts')
        .insert({
          ...payload,
          created_at: new Date().toISOString(),
        });

      if (error) {
        return { success: false, error: error.message };
      }
    }

    revalidatePath('/admin/blog');
    revalidatePath('/blog');
    revalidatePath(`/blog/${slug}`);

    return { success: true, slug };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function getOrCreateCategory(name: string) {
  try {
    const slug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    
    // Check if category exists
    const { data: existing } = await supabaseAdmin
      .from('blog_categories')
      .select('id')
      .eq('slug', slug)
      .maybeSingle();

    if (existing) {
      return { success: true, id: existing.id };
    }

    // Create new
    const { data: inserted, error } = await supabaseAdmin
      .from('blog_categories')
      .insert({ name: name.trim(), slug })
      .select('id')
      .single();

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, id: inserted.id };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}
