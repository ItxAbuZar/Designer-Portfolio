import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { getProjectBySlug, normalizeImageUrl } from '@/lib/content';
import { ArrowLeft, Calendar, Clock, Building2, ExternalLink } from 'lucide-react';
import Link from 'next/link';

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) return { title: 'Project Not Found' };

  return {
    title: project.title,
    description: project.seo_description ?? undefined,
    openGraph: { images: project.og_image_url ? [project.og_image_url] : [] },
  };
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;

  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  let gallery: Array<{ id: string; image_url: string; caption: string | null; alt_text: string | null }> = [];
  let software: Array<{ software?: { id: string; name: string; icon_url: string | null } }> = [];

  try {
    const { data: galleryData } = await supabaseAdmin
      .from('project_gallery')
      .select('id, image_url, caption, alt_text')
      .eq('project_id', project.id)
      .order('sort_order', { ascending: true });

    const { data: softwareData } = await supabaseAdmin
      .from('project_software')
      .select('software:software_id(id, name, icon_url)')
      .eq('project_id', project.id);

    gallery = ((galleryData ?? []) as Array<{ id: string; image_url: string; caption: string | null; alt_text: string | null }>)
      .map((g: any) => ({
        ...g,
        image_url: normalizeImageUrl(g.image_url || g.url || g.src),
      }))
      .filter((g: any) => Boolean(g.image_url));

    if ((!gallery || gallery.length === 0) && (project as any).gallery_json) {
      try {
        const parsed = typeof (project as any).gallery_json === 'string'
          ? JSON.parse((project as any).gallery_json)
          : (project as any).gallery_json;
        if (Array.isArray(parsed)) {
          gallery = parsed
            .map((g: any, i: number) => ({
              id: g.id || `json-${i}`,
              image_url: normalizeImageUrl(g.image_url || g.url || g.src),
              caption: g.caption || null,
              alt_text: g.alt_text || null,
            }))
            .filter((g: any) => Boolean(g.image_url));
        }
      } catch {
        // Ignore parse errors
      }
    }
    software = (softwareData ?? []) as unknown as Array<{ software?: { id: string; name: string; icon_url: string | null } }>;
  } catch {
    gallery = [];
    software = [];
  }

  return (
    <article className="py-20 md:py-28">
      <div className="max-w-4xl mx-auto px-6 lg:px-8">
        {/* Back link */}
        <Link href="/portfolio"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-10 group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Portfolio
        </Link>

        {/* Category + Title */}
        <span className="text-accent text-sm font-semibold uppercase tracking-widest">{project.category}</span>
        <h1 className="text-4xl sm:text-5xl font-display font-bold text-foreground leading-tight mt-2 mb-6">
          {project.title}
        </h1>

        {/* Meta row */}
        <div className="flex flex-wrap gap-6 text-sm text-muted-foreground mb-10">
          {project.client_name && (
            <div className="flex items-center gap-1.5">
              <Building2 className="w-4 h-4" />
              {project.client_name}
            </div>
          )}
          {project.project_year && (
            <div className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4" />
              {project.project_year}
            </div>
          )}
          {project.duration && (
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              {project.duration}
            </div>
          )}
        </div>

        {/* Cover image */}
        {project.cover_image_url && (
          <div className="rounded-card overflow-hidden mb-14 bg-secondary/20">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={project.cover_image_url} alt={project.title} className="w-full h-auto rounded-card" />
          </div>
        )}

        {/* Case study sections */}
        <div className="space-y-14">
          {project.description && (
            <section>
              <p className="text-lg text-muted-foreground leading-relaxed">{project.description}</p>
            </section>
          )}

          {project.challenge && (
            <CaseSection title="The Challenge" content={project.challenge} accent />
          )}
          {project.process && (
            <CaseSection title="Design Process" content={project.process} />
          )}
          {project.solution && (
            <CaseSection title="The Solution" content={project.solution} />
          )}
          {project.outcome && (
            <CaseSection title="Results & Outcome" content={project.outcome} accent />
          )}
        </div>

        {/* Software used */}
        {software && software.length > 0 && (
          <div className="mt-14 pt-10 border-t border-border">
            <h2 className="text-lg font-display font-semibold text-foreground mb-4">Tools Used</h2>
            <div className="flex flex-wrap gap-3">
              {software.map((s: any) => (
                <div key={s.software?.id}
                  className="flex items-center gap-2 px-3 py-2 bg-secondary rounded-btn text-sm font-medium text-foreground">
                  {s.software?.icon_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={s.software.icon_url} alt={s.software.name} className="w-5 h-5 object-contain" />
                  )}
                  {s.software?.name}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Gallery */}
        {gallery && gallery.length > 0 && (
          <div className="mt-14 space-y-6">
            <h2 className="text-xl font-display font-semibold text-foreground mb-6 border-b border-border pb-3">
              Project Gallery & Visual Assets
            </h2>
            <div className="space-y-6">
              {gallery.map((img: any, idx: number) => (
                <div
                  key={img.id || idx}
                  className="group border border-border bg-card rounded-card overflow-hidden shadow-sm hover:border-accent/40 transition-all p-5 sm:p-6 grid grid-cols-1 md:grid-cols-[1fr_1.2fr] gap-6 items-center"
                >
                  {/* Left Side: Caption & Open Image Button */}
                  <div className="space-y-4 flex flex-col justify-between h-full">
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-accent">Visual Asset #{idx + 1}</span>
                      <h3 className="text-base font-display font-semibold text-foreground mt-1">
                        {img.caption || 'Project Showcase Image'}
                      </h3>
                      {img.alt_text && (
                        <p className="text-xs text-muted-foreground mt-1">{img.alt_text}</p>
                      )}
                    </div>
                    <div className="pt-2">
                      <a
                        href={img.image_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-accent/10 hover:bg-accent text-accent hover:text-white text-xs font-semibold rounded-btn transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Open Image
                      </a>
                    </div>
                  </div>

                  {/* Right Side: Image Display */}
                  <div className="rounded-btn overflow-hidden bg-secondary/30 border border-border/50 max-h-[380px] flex items-center justify-center p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img.image_url}
                      alt={img.alt_text || img.caption || project.title}
                      className="w-full h-auto max-h-[360px] object-contain rounded-btn transition-transform duration-500 group-hover:scale-105"
                      onError={(e) => {
                        const target = e.currentTarget;
                        if (!target.dataset.retried) {
                          target.dataset.retried = 'true';
                          const match = target.src.match(/project-images\/.+/);
                          if (match) {
                            target.src = `/api/media/${match[0]}`;
                          }
                        }
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CTA */}
        <div className="mt-20 p-8 bg-primary text-primary-foreground rounded-card text-center">
          <h2 className="text-2xl font-display font-bold mb-2">Interested in working together?</h2>
          <p className="text-primary-foreground/70 mb-6">Let&apos;s discuss your next project.</p>
          <Link href="/contact"
            className="inline-flex items-center gap-2 px-6 py-3 bg-accent text-white font-display font-semibold rounded-btn hover:bg-accent/90 transition-colors">
            Start a Conversation
          </Link>
        </div>
      </div>
    </article>
  );
}

function CaseSection({ title, content, accent }: { title: string; content: string; accent?: boolean }) {
  return (
    <section>
      <div className={`inline-flex items-center gap-2 mb-4 ${accent ? 'text-accent' : 'text-foreground'}`}>
        <span className="w-5 h-px bg-current opacity-50" />
        <h2 className="text-xs font-semibold uppercase tracking-widest">{title}</h2>
      </div>
      <p className="text-base text-foreground leading-relaxed whitespace-pre-wrap">{content}</p>
    </section>
  );
}
