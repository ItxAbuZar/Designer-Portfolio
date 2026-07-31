import React from 'react';
import type { Metadata } from 'next';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { BlogListTable } from '@/components/admin/BlogListTable';
import { BookOpen, FileText, CheckCircle } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Manage Blog Posts',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function AdminBlogPage() {
  // Query posts with categories
  const { data: dbPosts, error } = await supabaseAdmin
    .from('blog_posts')
    .select('id, title, slug, published, published_at, created_at, blog_categories(id, name, slug)')
    .order('created_at', { ascending: false });

  // Handle queries and map categories arrays/objects to singular name object format
  const posts = (dbPosts || []).map((post: any) => {
    let category = null;
    if (post.blog_categories) {
      if (Array.isArray(post.blog_categories)) {
        if (post.blog_categories.length > 0) {
          category = { name: post.blog_categories[0].name };
        }
      } else {
        category = { name: post.blog_categories.name };
      }
    }
    return {
      id: post.id,
      title: post.title,
      slug: post.slug,
      published: post.published,
      published_at: post.published_at,
      created_at: post.created_at,
      blog_categories: category,
    };
  });
  
  // Calculate quick stats
  const totalPosts = posts.length;
  const publishedPosts = posts.filter((p) => p.published).length;
  const draftPosts = totalPosts - publishedPosts;

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-display font-bold text-foreground">Blog Posts</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your design insights, process breakdowns, and case study articles.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="rounded-card border border-border bg-card p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-btn bg-secondary flex items-center justify-center text-muted-foreground flex-shrink-0">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Total Articles</p>
            <p className="text-2xl font-bold text-foreground mt-1">{totalPosts}</p>
          </div>
        </div>

        <div className="rounded-card border border-border bg-card p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-btn bg-emerald-100 dark:bg-emerald-950/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 flex-shrink-0">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Published</p>
            <p className="text-2xl font-bold text-foreground mt-1">{publishedPosts}</p>
          </div>
        </div>

        <div className="rounded-card border border-border bg-card p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-btn bg-amber-100 dark:bg-amber-950/30 flex items-center justify-center text-amber-600 dark:text-amber-400 flex-shrink-0">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Drafts</p>
            <p className="text-2xl font-bold text-foreground mt-1">{draftPosts}</p>
          </div>
        </div>
      </div>

      {/* Main Table view */}
      <BlogListTable initialPosts={posts} />
    </div>
  );
}
