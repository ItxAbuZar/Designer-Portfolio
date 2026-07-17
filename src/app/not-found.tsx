import Link from 'next/link';
import { ArrowLeft, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <section className="min-h-[calc(100vh-64px)] flex items-center justify-center px-6">
      <div className="max-w-2xl mx-auto text-center">
        {/* Large 404 */}
        <div className="relative mb-8">
          <p
            className="text-[160px] sm:text-[200px] font-display font-bold leading-none select-none"
            style={{
              background: 'linear-gradient(135deg, hsl(var(--color-foreground) / 0.06) 0%, hsl(var(--color-foreground) / 0.02) 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
            aria-hidden
          >
            404
          </p>
          <div
            className="absolute inset-0 flex items-center justify-center"
            aria-hidden
          >
            <div
              className="w-40 h-40 rounded-full opacity-30 blur-3xl"
              style={{ background: 'radial-gradient(circle, rgba(0,85,255,0.4) 0%, transparent 70%)' }}
            />
          </div>
        </div>

        <p className="text-accent text-sm font-semibold uppercase tracking-widest mb-3">Page Not Found</p>
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-foreground leading-tight mb-4">
          This page seems to have wandered off.
        </h1>
        <p className="text-muted-foreground leading-relaxed max-w-md mx-auto mb-10">
          The page you&apos;re looking for doesn&apos;t exist or may have been moved. Let&apos;s get you back somewhere useful.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 h-12 px-7 bg-primary text-primary-foreground font-display font-medium rounded-btn hover:bg-primary/90 transition-all duration-300 hover:gap-3"
          >
            <Home className="w-4 h-4" />
            Go Home
          </Link>
          <Link
            href="/portfolio"
            className="inline-flex items-center gap-2 h-12 px-7 border border-border text-foreground font-display font-medium rounded-btn hover:bg-secondary transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            View Portfolio
          </Link>
        </div>

        {/* Helpful links */}
        <div className="mt-12 pt-8 border-t border-border">
          <p className="text-sm text-muted-foreground mb-4">Or try one of these pages:</p>
          <div className="flex flex-wrap justify-center gap-3">
            {[
              { href: '/about', label: 'About' },
              { href: '/services', label: 'Services' },
              { href: '/experience', label: 'Experience' },
              { href: '/resume', label: 'Resume' },
              { href: '/contact', label: 'Contact' },
            ].map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="text-sm text-muted-foreground hover:text-accent transition-colors px-3 py-1.5 rounded-btn hover:bg-secondary"
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
