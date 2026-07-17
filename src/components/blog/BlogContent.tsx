'use client';

import React, { useEffect, useState, useRef } from 'react';
import { Share2, Link as LinkIcon, Check, ChevronDown, ChevronUp, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

const LinkedinIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} width="16" height="16">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
  </svg>
);

const TwitterIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} width="16" height="16">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
  </svg>
);

const FacebookIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} width="16" height="16">
    <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c4.56-.93 8-4.96 8-9.75z"/>
  </svg>
);

interface TocItem {
  id: string;
  text: string;
  level: number;
}

export function BlogContent({ title, contentHtml }: { title: string; contentHtml: string }) {
  const [toc, setToc] = useState<TocItem[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  const [tocOpen, setTocOpen] = useState(true);
  const contentRef = useRef<HTMLDivElement>(null);

  // Calculate reading progress
  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const progress = (window.scrollY / totalHeight) * 100;
        setScrollProgress(progress);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Generate Table of Contents & Inject IDs to Headings
  useEffect(() => {
    if (!contentRef.current) return;

    // Select H2, H3 headings in the content container
    const headings = contentRef.current.querySelectorAll('h2, h3');
    const tocItems: TocItem[] = [];

    headings.forEach((heading, idx) => {
      const text = heading.textContent || '';
      // Generate safe unique ID
      const id = heading.id || text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || `section-${idx}`;
      heading.id = id;

      tocItems.push({
        id,
        text,
        level: heading.tagName.toLowerCase() === 'h2' ? 2 : 3,
      });
    });

    setToc(tocItems);
  }, [contentHtml]);

  // Track active heading on scroll
  useEffect(() => {
    if (toc.length === 0) return;

    const observerOptions = {
      root: null,
      rootMargin: '-10% 0px -75% 0px', // Trigger when heading is near the top
      threshold: 0,
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveId(entry.target.id);
        }
      });
    }, observerOptions);

    const headings = contentRef.current?.querySelectorAll('h2, h3');
    headings?.forEach((heading) => observer.observe(heading));

    return () => {
      headings?.forEach((heading) => observer.unobserve(heading));
    };
  }, [toc]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareUrl = typeof window !== 'undefined' ? encodeURIComponent(window.location.href) : '';
  const shareTitle = encodeURIComponent(title);

  return (
    <>
      {/* Reading Progress Bar */}
      <div className="fixed top-0 left-0 w-full h-1 bg-border z-[100]">
        <div
          className="h-full bg-primary transition-all duration-75"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <div className="grid lg:grid-cols-[1fr_280px] gap-12 items-start">
        {/* Main Content Area */}
        <article className="min-w-0">
          <div
            ref={contentRef}
            className="prose prose-slate dark:prose-invert max-w-none 
              prose-headings:font-display prose-headings:font-bold prose-headings:text-foreground
              prose-h2:text-2xl prose-h2:mt-10 prose-h2:mb-4
              prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-3
              prose-p:text-muted-foreground prose-p:leading-relaxed prose-p:mb-6 prose-p:text-sm
              prose-a:text-accent prose-a:no-underline hover:prose-a:underline
              prose-strong:text-foreground
              prose-ul:list-disc prose-ul:pl-6 prose-ul:mb-6 prose-ul:text-sm prose-ul:text-muted-foreground
              prose-ol:list-decimal prose-ol:pl-6 prose-ol:mb-6 prose-ol:text-sm prose-ol:text-muted-foreground
              prose-li:mb-2
              prose-blockquote:border-l-4 prose-blockquote:border-accent prose-blockquote:pl-4 prose-blockquote:italic prose-blockquote:text-muted-foreground prose-blockquote:mb-6
              prose-code:text-accent prose-code:bg-secondary/40 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-xs
              prose-pre:bg-secondary/20 prose-pre:border prose-pre:border-border prose-pre:p-4 prose-pre:rounded-btn prose-pre:overflow-x-auto prose-pre:mb-6"
            dangerouslySetInnerHTML={{ __html: contentHtml }}
          />
        </article>

        {/* Sidebar (TOC & Share) */}
        <aside className="sticky top-24 space-y-8 hidden lg:block">
          {/* Table of Contents */}
          {toc.length > 0 && (
            <div className="rounded-card border border-border bg-card p-5">
              <button
                onClick={() => setTocOpen(!tocOpen)}
                className="flex items-center justify-between w-full font-display font-bold text-sm text-foreground mb-4"
              >
                <span>Table of Contents</span>
                {tocOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {tocOpen && (
                <ul className="space-y-2.5 text-xs text-muted-foreground max-h-[350px] overflow-y-auto pr-1">
                  {toc.map((item) => (
                    <li
                      key={item.id}
                      style={{ paddingLeft: `${(item.level - 2) * 12}px` }}
                    >
                      <a
                        href={`#${item.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className={`block transition-colors hover:text-foreground leading-snug ${
                          activeId === item.id ? 'text-accent font-semibold' : ''
                        }`}
                      >
                        {item.text}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Social Share Box */}
          <div className="rounded-card border border-border bg-card p-5">
            <h3 className="font-display font-bold text-sm text-foreground mb-4 flex items-center gap-2">
              <Share2 className="w-4 h-4 text-muted-foreground/60" />
              <span>Share Article</span>
            </h3>
            <div className="flex gap-2">
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 border border-border bg-card hover:bg-secondary rounded-btn flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                title="Share on LinkedIn"
              >
                <LinkedinIcon className="w-4 h-4" />
              </a>
              <a
                href={`https://twitter.com/intent/tweet?url=${shareUrl}&text=${shareTitle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 border border-border bg-card hover:bg-secondary rounded-btn flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                title="Share on X"
              >
                <TwitterIcon className="w-4 h-4" />
              </a>
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 border border-border bg-card hover:bg-secondary rounded-btn flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                title="Share on Facebook"
              >
                <FacebookIcon className="w-4 h-4" />
              </a>
              <button
                onClick={handleCopyLink}
                className="w-10 h-10 border border-border bg-card hover:bg-secondary rounded-btn flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                title="Copy Link"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <LinkIcon className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
