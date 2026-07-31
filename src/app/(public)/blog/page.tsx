import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Rss, PenLine } from 'lucide-react';
import { getPublishedBlogPosts, getBlogCategories } from '@/lib/content';
import { SearchInput } from '@/components/shared/SearchInput';

export const metadata: Metadata = {
  title: 'Blog',
  description: 'Design insights, process breakdowns, and creative thinking from a brand designer.',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function BlogPage(props: {
  searchParams: Promise<{ category?: string; query?: string }>;
}) {
  const searchParams = await props.searchParams;
  const activeCategory = searchParams.category || 'All';
  const searchQuery = searchParams.query || '';

  // Load from DB
  const categoriesData = await getBlogCategories();
  const categories = ['All', ...categoriesData.map((c) => c.name)];

  // Fetch posts filtered by category
  const posts = await getPublishedBlogPosts(activeCategory === 'All' ? undefined : activeCategory);

  // Apply query search locally
  let filteredPosts = posts;
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    filteredPosts = posts.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        (p.excerpt && p.excerpt.toLowerCase().includes(q))
    );
  }

  const featuredPost = filteredPosts.find((p) => p.published) || filteredPosts[0];
  const restPosts = featuredPost
    ? filteredPosts.filter((p) => p.id !== featuredPost.id)
    : filteredPosts;

  return (
    <section className="py-20 md:py-28 bg-background">
      <div className="max-w-6xl mx-auto px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-xl">
            <p className="text-muted-foreground text-sm font-semibold uppercase tracking-widest mb-3">Blog</p>
            <h1 className="text-4xl sm:text-5xl font-display font-bold text-foreground leading-tight">
              Design thinking, written down.
            </h1>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              Perspectives on branding, craft, and the creative process — from someone who does this every day.
            </p>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <Rss className="w-4 h-4 text-muted-foreground/60" />
            <span>New posts monthly</span>
          </div>
        </div>

        {/* Search & Categories bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-border pb-8 mb-12">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const isActive = activeCategory.toLowerCase() === cat.toLowerCase();
              const url = cat === 'All' ? '/blog' : `/blog?category=${encodeURIComponent(cat)}`;
              return (
                <Link
                  key={cat}
                  href={url}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-all duration-200 ${
                    isActive
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-card text-muted-foreground border-border hover:border-muted hover:text-foreground'
                  }`}
                >
                  {cat}
                </Link>
              );
            })}
          </div>
          <SearchInput placeholder="Search articles..." />
        </div>

        {/* Empty State */}
        {filteredPosts.length === 0 && (
          <div className="text-center py-20 border border-dashed border-border rounded-card bg-card/30">
            <PenLine className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="text-lg font-display font-bold text-foreground mb-1">No articles found</h3>
            <p className="text-muted-foreground text-sm max-w-sm mx-auto mb-6">
              We couldn't find any articles matching your filters or search query. Try clearing the search.
            </p>
            <Link
              href="/blog"
              className="inline-flex h-9 px-4 bg-secondary text-secondary-foreground text-xs font-semibold rounded-btn hover:bg-secondary/80 items-center transition-colors"
            >
              Clear filters
            </Link>
          </div>
        )}

        {/* Featured Post (only show if no text query is active or it matches) */}
        {!searchQuery && featuredPost && (
          <Link
            href={`/blog/${featuredPost.slug}`}
            className="group block rounded-card border border-border bg-card overflow-hidden mb-10 hover:-translate-y-1 hover:shadow-md transition-all duration-300"
          >
            <div className="grid md:grid-cols-[1.2fr_0.8fr]">
              <div className="p-8 md:p-10 flex flex-col justify-between min-h-[300px]">
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-secondary text-foreground border border-border">
                      {featuredPost.category?.name || 'Design'}
                    </span>
                    <span className="text-xs text-muted-foreground">{featuredPost.read_time}</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-display font-bold text-foreground leading-snug group-hover:text-accent transition-colors">
                    {featuredPost.title}
                  </h2>
                  <p className="mt-4 text-muted-foreground leading-relaxed text-sm">
                    {featuredPost.excerpt}
                  </p>
                </div>
                <div className="mt-8 flex items-center gap-2 text-foreground font-semibold text-xs group-hover:text-accent transition-colors">
                  Read article
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
              <div className="bg-secondary/40 hidden md:flex items-center justify-center relative overflow-hidden">
                {featuredPost.featured_image ? (
                  <img
                    src={featuredPost.featured_image}
                    alt={featuredPost.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <PenLine className="w-16 h-16 text-muted-foreground/10" />
                )}
              </div>
            </div>
          </Link>
        )}

        {/* Posts grid */}
        {restPosts.length > 0 && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {restPosts.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="group block rounded-card border border-border bg-card overflow-hidden hover:-translate-y-1 hover:shadow-md transition-all duration-300"
              >
                <div className="aspect-[16/10] bg-secondary/40 flex items-center justify-center overflow-hidden relative border-b border-border">
                  {post.featured_image ? (
                    <img
                      src={post.featured_image}
                      alt={post.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <PenLine className="w-10 h-10 text-muted-foreground/10" />
                  )}
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-secondary text-foreground border border-border">
                      {post.category?.name || 'Design'}
                    </span>
                    <span className="text-xs text-muted-foreground">{post.read_time}</span>
                  </div>
                  <h3 className="font-display font-bold text-base text-foreground leading-snug group-hover:text-accent transition-colors line-clamp-2">
                    {post.title}
                  </h3>
                  <p className="mt-2 text-xs text-muted-foreground leading-relaxed line-clamp-3">
                    {post.excerpt}
                  </p>
                  <p className="mt-4 text-[10px] text-muted-foreground font-medium uppercase tracking-wider">{post.published_at}</p>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Bottom Banner */}
        <div className="mt-20 rounded-card border border-border bg-card p-10 text-center relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-2xl font-display font-bold text-foreground mb-2">
              More content on the way.
            </h2>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto text-sm">
              These posts are written between client projects. Subscribe to stay updated on branding, design systems, and packaging.
            </p>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 h-11 px-6 bg-primary text-primary-foreground font-display font-semibold text-sm rounded-btn hover:bg-primary/95 transition-colors"
            >
              Get in Touch
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

      </div>
    </section>
  );
}
