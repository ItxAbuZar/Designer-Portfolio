import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, Clock, User, PenLine } from 'lucide-react';
import { getBlogPostBySlug, getRelatedBlogPosts } from '@/lib/content';
import { BlogContent } from '@/components/blog/BlogContent';
import { markdownToHtml } from '@/utils/markdown';

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const post = await getBlogPostBySlug(params.slug);

  if (!post) {
    return {
      title: 'Post Not Found',
    };
  }

  return {
    title: post.seo_title || post.title,
    description: post.seo_description || post.excerpt,
    openGraph: post.featured_image
      ? {
          images: [{ url: post.featured_image }],
        }
      : undefined,
  };
}

export default async function BlogPostPage(props: Props) {
  const params = await props.params;
  const post = await getBlogPostBySlug(params.slug);

  if (!post) {
    notFound();
  }

  const relatedPosts = await getRelatedBlogPosts(params.slug, 3);
  const contentHtml = markdownToHtml(post.content);

  return (
    <section className="py-20 md:py-28 bg-background">
      <div className="max-w-4xl mx-auto px-6">
        
        {/* Back Link */}
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-12 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to all articles
        </Link>

        {/* Hero Header */}
        <header className="mb-12">
          <div className="flex items-center gap-3 mb-6">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-secondary text-foreground border border-border">
              {post.category?.name || 'Design'}
            </span>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Clock className="w-3.5 h-3.5" />
              <span>{post.read_time}</span>
            </div>
          </div>
          
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold text-foreground leading-tight tracking-tight mb-8">
            {post.title}
          </h1>

          {/* Author/Date meta */}
          <div className="flex flex-wrap items-center gap-6 py-6 border-y border-border">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-secondary/80 flex items-center justify-center border border-border">
                <User className="w-4 h-4 text-muted-foreground" />
              </div>
              <div>
                <p className="text-xs font-semibold text-foreground">Abuzar</p>
                <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">Designer & Writer</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground ml-auto sm:ml-0">
              <Calendar className="w-4 h-4 text-muted-foreground/60" />
              <span>{post.published_at || 'Draft'}</span>
            </div>
          </div>
        </header>

        {/* Featured Image */}
        {post.featured_image && (
          <div className="aspect-[21/9] rounded-card overflow-hidden border border-border bg-secondary/20 mb-12">
            <img src={post.featured_image} alt={post.title} className="w-full h-full object-cover" />
          </div>
        )}

        {/* Article Body + Dynamic Sidebar (TOC & Share) */}
        <BlogContent title={post.title} contentHtml={contentHtml} />

        {/* Footer Author Bio Box */}
        <div className="mt-16 p-8 rounded-card border border-border bg-card flex flex-col sm:flex-row items-center gap-6">
          <div className="w-16 h-16 rounded-full bg-secondary/80 flex items-center justify-center border border-border flex-shrink-0">
            <User className="w-6 h-6 text-muted-foreground" />
          </div>
          <div className="text-center sm:text-left">
            <h3 className="font-display font-bold text-base text-foreground mb-1">Written by Abuzar</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Creative brand and packaging designer exploring strategies, design theory, and processes that help visual identities scale.
            </p>
          </div>
        </div>

        {/* Related Posts Section */}
        {relatedPosts.length > 0 && (
          <div className="mt-24 pt-16 border-t border-border">
            <h2 className="text-2xl font-display font-bold text-foreground mb-8">Related Articles</h2>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
              {relatedPosts.map((rPost) => (
                <Link
                  key={rPost.id}
                  href={`/blog/${rPost.slug}`}
                  className="group block rounded-card border border-border bg-card overflow-hidden hover:-translate-y-1 hover:shadow-md transition-all duration-300"
                >
                  <div className="aspect-[16/10] bg-secondary/40 flex items-center justify-center overflow-hidden border-b border-border">
                    {rPost.featured_image ? (
                      <img src={rPost.featured_image} alt={rPost.title} className="w-full h-full object-cover" />
                    ) : (
                      <PenLine className="w-8 h-8 text-muted-foreground/10" />
                    )}
                  </div>
                  <div className="p-4">
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-secondary text-foreground border border-border inline-block mb-2">
                      {rPost.category?.name || 'Design'}
                    </span>
                    <h3 className="font-display font-bold text-sm text-foreground group-hover:text-accent transition-colors line-clamp-2 leading-snug">
                      {rPost.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

      </div>
    </section>
  );
}
