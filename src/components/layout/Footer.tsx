import React from 'react';
import Link from 'next/link';
import { SocialIcon } from '@/components/shared/SocialIcon';

interface SocialLinkData {
  platform: string;
  url: string;
  placement: string;
  is_active: boolean;
}

const footerLinks = {
  Work: [
    { label: 'Portfolio', href: '/portfolio' },
    { label: 'Services', href: '/services' },
    { label: 'Blog', href: '/blog' },
  ],
  About: [
    { label: 'About Me', href: '/about' },
    { label: 'Experience', href: '/experience' },
    { label: 'Testimonials', href: '/testimonials' },
    { label: 'Resume', href: '/resume' },
  ],
  Contact: [
    { label: "Let's Talk", href: '/contact' },
    { label: 'Hire Me', href: '/contact' },
  ],
};

interface ContactInfoConfig {
  email?: string;
  phone?: string;
  address?: string;
}

interface FooterProps {
  socialLinks?: SocialLinkData[];
  contactInfo?: ContactInfoConfig;
}

export function Footer({ socialLinks = [], contactInfo }: FooterProps) {
  const footerSocials = socialLinks.filter(l => l.placement === 'footer' && l.is_active);
  const phoneDigits = contactInfo?.phone ? contactInfo.phone.replace(/[^0-9]/g, '') : '';

  return (
    <footer className="bg-secondary/30 border-t border-border/80 mt-auto">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-10 md:py-16">

        {/* ── Desktop layout (md+): original 5-col grid ── */}
        <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-5 gap-12">
          {/* Brand column */}
          <div className="lg:col-span-2">
            <Link href="/" className="font-display font-bold text-2xl tracking-tight text-foreground">
              Abuzar<span className="text-accent">.</span>
            </Link>
            <p className="mt-4 text-muted-foreground text-sm leading-relaxed max-w-xs">
              Creative designer specializing in brand identity, packaging design, and digital experiences that leave a lasting impression.
            </p>
            {(contactInfo?.email || contactInfo?.phone) && (
              <div className="mt-4 space-y-1 text-xs text-muted-foreground">
                {contactInfo.email && (
                  <p>
                    Email:{' '}
                    <a href={`mailto:${contactInfo.email}`} className="text-foreground hover:text-accent font-medium transition-colors">
                      {contactInfo.email}
                    </a>
                  </p>
                )}
                {contactInfo.phone && (
                  <p>
                    Phone / WhatsApp:{' '}
                    <a
                      href={phoneDigits ? `https://wa.me/${phoneDigits}` : `tel:${contactInfo.phone}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-foreground hover:text-accent font-medium transition-colors"
                    >
                      {contactInfo.phone}
                    </a>
                  </p>
                )}
              </div>
            )}
            {footerSocials.length > 0 && (
              <div className="flex items-center gap-3 mt-6 flex-wrap">
                {footerSocials.map((link, i) => (
                  <a
                    key={`d-${link.platform}-${i}`}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={link.platform}
                    className="w-9 h-9 rounded-btn border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-all duration-200"
                  >
                    <SocialIcon platform={link.platform} className="w-4 h-4" />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Nav columns */}
          {Object.entries(footerLinks).map(([group, links]) => (
            <div key={group}>
              <h3 className="text-xs font-display font-semibold uppercase tracking-widest text-muted-foreground/60 mb-4">
                {group}
              </h3>
              <ul className="space-y-3">
                {links.map(({ label, href }) => (
                  <li key={label}>
                    <Link href={href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* ── Mobile layout (<md): compact stacked design ── */}
        <div className="md:hidden space-y-8">
          {/* Brand + socials */}
          <div className="text-center">
            <Link href="/" className="font-display font-bold text-xl tracking-tight text-foreground">
              Abuzar<span className="text-accent">.</span>
            </Link>
            <p className="mt-2 text-muted-foreground text-xs leading-relaxed max-w-[280px] mx-auto">
              Brand identity, packaging design &amp; digital experiences that leave a lasting impression.
            </p>
            {footerSocials.length > 0 && (
              <div className="flex items-center justify-center gap-2.5 mt-4">
                {footerSocials.map((link, i) => (
                  <a
                    key={`m-${link.platform}-${i}`}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={link.platform}
                    className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-all duration-200"
                  >
                    <SocialIcon platform={link.platform} className="w-3.5 h-3.5" />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Nav links as compact horizontal rows */}
          <div className="grid grid-cols-3 gap-4 text-center">
            {Object.entries(footerLinks).map(([group, links]) => (
              <div key={group}>
                <h3 className="text-[10px] font-display font-semibold uppercase tracking-widest text-muted-foreground/50 mb-2.5">
                  {group}
                </h3>
                <ul className="space-y-1.5">
                  {links.map(({ label, href }) => (
                    <li key={label}>
                      <Link href={href} className="text-xs text-muted-foreground hover:text-foreground transition-colors">
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 md:mt-12 pt-6 md:pt-8 border-t border-border/50 flex flex-col items-center justify-center gap-1 text-center">
          <p className="text-xs md:text-sm text-muted-foreground/60">
            © {new Date().getFullYear()} Abuzar. All rights reserved.
          </p>
          <p className="text-[10px] md:text-xs text-muted-foreground/40">
            Designed &amp; built with precision.
          </p>
        </div>
      </div>
    </footer>
  );
}
