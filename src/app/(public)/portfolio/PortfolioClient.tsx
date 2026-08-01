'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ArrowRight } from 'lucide-react';
import { cn } from '@/utils/cn';
import { normalizeImageUrl } from '@/lib/content';

interface Project {
  id: string;
  title: string;
  slug: string;
  short_description: string | null;
  cover_image_url: string | null;
  category: string;
  is_featured: boolean;
  sort_order: number;
}

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] } },
  exit: { opacity: 0, scale: 0.95, transition: { duration: 0.2 } },
};

export function PortfolioClient({ projects, categories }: { projects: Project[]; categories: string[] }) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      const matchCat = activeCategory === 'All' || p.category === activeCategory;
      const matchSearch = search === '' ||
        p.title.toLowerCase().includes(search.toLowerCase()) ||
        (p.short_description ?? '').toLowerCase().includes(search.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [projects, activeCategory, search]);

  return (
    <div className="py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Page header */}
        <div className="mb-14 max-w-2xl">
          <p className="text-accent text-sm font-semibold uppercase tracking-widest mb-3">My Work</p>
          <h1 className="text-4xl sm:text-5xl font-display font-bold text-foreground mb-5 leading-tight">
            Selected Projects
          </h1>
          <p className="text-muted-foreground text-lg leading-relaxed">
            A curated collection of branding, packaging, and digital design projects — each telling a unique story.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-10">
          {/* Search */}
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects…"
              className="w-full h-10 pl-9 pr-3 text-sm rounded-btn border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          {/* Category chips */}
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={cn(
                  'px-4 py-2 text-sm font-medium rounded-btn transition-all duration-200',
                  activeCategory === cat
                    ? 'bg-primary text-primary-foreground shadow-xs'
                    : 'bg-secondary text-muted-foreground hover:text-foreground hover:bg-secondary/80'
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground">No projects match your search.</p>
          </div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <AnimatePresence mode="popLayout">
              {filtered.map((project) => (
                <motion.div
                  key={project.id}
                  variants={cardVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  layout
                >
                  <Link href={`/portfolio/${project.slug}`} className="group block bg-card border border-border rounded-card overflow-hidden hover:-translate-y-1.5 hover:shadow-md transition-all duration-300">
                    {/* Cover image */}
                    <div className="aspect-[4/3] bg-muted overflow-hidden">
                      {normalizeImageUrl(project.cover_image_url) ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={normalizeImageUrl(project.cover_image_url)}
                          alt={project.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-accent/10 to-accent/5">
                          <span className="text-4xl opacity-20">✦</span>
                        </div>
                      )}
                    </div>

                    {/* Card content */}
                    <div className="p-5">
                      <span className="text-xs font-semibold text-accent uppercase tracking-wider">{project.category}</span>
                      <h2 className="mt-1.5 text-base font-display font-semibold text-foreground group-hover:text-accent transition-colors leading-snug">
                        {project.title}
                      </h2>
                      {project.short_description && (
                        <p className="mt-2 text-sm text-muted-foreground leading-relaxed line-clamp-2">
                          {project.short_description}
                        </p>
                      )}
                      <div className="mt-4 flex items-center gap-1.5 text-sm font-medium text-accent opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        View Case Study
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Count */}
        <p className="mt-10 text-sm text-muted-foreground text-center">
          Showing {filtered.length} of {projects.length} projects
        </p>
      </div>
    </div>
  );
}
