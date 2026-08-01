import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { ProjectForm } from '../../ProjectForm';

import { normalizeImageUrl } from '@/lib/content';

export const metadata: Metadata = { title: 'Edit Project' };
export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface ProjectRow {
  id: string;
  title: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  category: string;
  status: string;
  is_featured: boolean;
  client_name: string | null;
  client_industry: string | null;
  project_year: number | null;
  duration: string | null;
  challenge: string | null;
  process: string | null;
  solution: string | null;
  outcome: string | null;
  cover_image_url: string | null;
  seo_title: string | null;
  seo_description: string | null;
}

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const { data } = await supabaseAdmin
    .from('projects')
    .select('*')
    .eq('id', id)
    .single();

  const project = data as unknown as ProjectRow;

  if (!project) notFound();

  const { data: galleryData } = await supabaseAdmin
    .from('project_gallery')
    .select('id, image_url, caption, alt_text')
    .eq('project_id', id)
    .order('sort_order', { ascending: true });

  let initialGallery: Array<{ id?: string; image_url: string; caption?: string; alt_text?: string }> = [];

  if (galleryData && galleryData.length > 0) {
    initialGallery = galleryData
      .map((g: any) => ({
        id: g.id,
        image_url: normalizeImageUrl(g.image_url || g.url || g.src),
        caption: g.caption || '',
        alt_text: g.alt_text || '',
      }))
      .filter((g) => Boolean(g.image_url));
  } else if ((project as any).gallery_json) {
    try {
      const parsed = typeof (project as any).gallery_json === 'string'
        ? JSON.parse((project as any).gallery_json)
        : (project as any).gallery_json;
      if (Array.isArray(parsed)) {
        initialGallery = parsed
          .map((g: any) => ({
            id: g.id,
            image_url: normalizeImageUrl(g.image_url || g.url || g.src),
            caption: g.caption || '',
            alt_text: g.alt_text || '',
          }))
          .filter((g) => Boolean(g.image_url));
      }
    } catch {
      // Ignore JSON parse errors
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-display font-bold text-foreground mb-6">Edit Project</h1>
      <ProjectForm
        projectId={project.id}
        initial={{
          title: project.title,
          slug: project.slug,
          short_description: project.short_description ?? '',
          description: project.description ?? '',
          category: project.category,
          status: (project.status as 'draft' | 'published' | 'archived') ?? 'draft',
          is_featured: project.is_featured,
          client_name: project.client_name ?? '',
          client_industry: project.client_industry ?? '',
          project_year: project.project_year?.toString() ?? '',
          duration: project.duration ?? '',
          challenge: project.challenge ?? '',
          process: project.process ?? '',
          solution: project.solution ?? '',
          outcome: project.outcome ?? '',
          cover_image_url: project.cover_image_url ?? '',
          seo_title: project.seo_title ?? '',
          seo_description: project.seo_description ?? '',
        }}
        initialGallery={initialGallery}
      />
    </div>
  );
}
