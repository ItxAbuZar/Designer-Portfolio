import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Download, FileText } from 'lucide-react';
import { getActiveResume } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Resume',
  description: 'Download my resume or get in touch about collaboration opportunities.',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function ResumePage() {
  const resume = await getActiveResume();

  return (
    <section className="py-20 md:py-28">
      <div className="max-w-5xl mx-auto px-6 lg:px-8">
        <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-12 items-start">
          <div>
            <p className="text-accent text-sm font-semibold uppercase tracking-widest mb-3">Resume</p>
            <h1 className="text-4xl sm:text-5xl font-display font-bold text-foreground leading-tight">
              Experience shaped by strategy, craft, and clear communication.
            </h1>
            <p className="mt-6 text-lg text-muted-foreground leading-relaxed">
              I work with founders and teams who want thoughtful visual systems that feel polished from the first impression to the final detail.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              {resume ? (
                <a
                  href={resume.file_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 h-12 px-6 bg-primary text-primary-foreground rounded-btn hover:bg-primary/90 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Download Resume
                </a>
              ) : (
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 h-12 px-6 bg-primary text-primary-foreground rounded-btn hover:bg-primary/90 transition-colors"
                >
                  Request Resume
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 h-12 px-6 border border-border text-foreground rounded-btn hover:bg-secondary transition-colors"
              >
                Let&apos;s Talk
              </Link>
            </div>
          </div>

          <div className="rounded-card border border-border bg-card p-8 shadow-sm">
            <div className="flex items-center gap-3 text-accent">
              <FileText className="w-5 h-5" />
              <span className="text-sm font-semibold uppercase tracking-wider">Available for hire</span>
            </div>
            <div className="mt-6 space-y-4 text-sm text-muted-foreground">
              <p>Brand identity</p>
              <p>Packaging design</p>
              <p>Digital product design</p>
              <p>Creative direction and launch support</p>
            </div>
            {resume && (
              <p className="mt-6 text-sm text-muted-foreground">
                Current version {resume.version} · {resume.file_name}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
