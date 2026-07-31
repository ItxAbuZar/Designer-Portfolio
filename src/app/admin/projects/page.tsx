import type { Metadata } from 'next';
import Link from 'next/link';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { Plus } from 'lucide-react';
import { ProjectsTable } from './ProjectsTable';

export const metadata: Metadata = { title: 'Projects' };

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function ProjectsPage() {
  const { data: projects } = await supabaseAdmin
    .from('projects')
    .select('id, title, slug, category, status, is_featured, sort_order, created_at, published_at')
    .order('sort_order', { ascending: true });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Projects</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{(projects ?? []).length} total projects</p>
        </div>
        <Link
          href="/admin/projects/new"
          className="inline-flex items-center gap-2 h-10 px-5 bg-primary text-primary-foreground text-sm font-display font-medium rounded-btn hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Project
        </Link>
      </div>

      <ProjectsTable projects={projects ?? []} />
    </div>
  );
}
