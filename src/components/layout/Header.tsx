'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { cn } from '@/utils/cn';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { SocialIcon } from '@/components/shared/SocialIcon';

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/portfolio', label: 'Portfolio' },
  { href: '/services', label: 'Services' },
  { href: '/experience', label: 'Experience' },
  { href: '/about', label: 'About' },
  { href: '/resume', label: 'Resume' },
  { href: '/blog', label: 'Blog' },
  { href: '/contact', label: "Let's Talk" },
];

interface SocialLinkData {
  platform: string;
  url: string;
  placement: string;
  is_active: boolean;
}

interface ContactInfoData {
  email?: string;
  phone?: string;
  address?: string;
}

interface HeaderProps {
  socialLinks?: SocialLinkData[];
  contactInfo?: ContactInfoData;
}

export function Header({ socialLinks = [], contactInfo }: HeaderProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const phoneDigits = contactInfo?.phone ? contactInfo.phone.replace(/[^0-9]/g, '') : '';
  const whatsappUrl = phoneDigits ? `https://wa.me/${phoneDigits}` : '';

  let navbarSocials = socialLinks.filter(l => l.placement === 'navbar' && l.is_active);
  if (whatsappUrl) {
    const existingWaIndex = navbarSocials.findIndex(l => l.platform.toLowerCase() === 'whatsapp');
    if (existingWaIndex >= 0) {
      navbarSocials = navbarSocials.map((l, i) => i === existingWaIndex ? { ...l, url: whatsappUrl } : l);
    } else {
      navbarSocials = [...navbarSocials, { platform: 'whatsapp', url: whatsappUrl, placement: 'navbar', is_active: true }];
    }
  }

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile nav on route change
  useEffect(() => { setMobileOpen(false); }, [pathname]);

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
          scrolled
            ? 'glass border-b border-border/50 shadow-sm'
            : 'bg-transparent'
        )}
      >
        <nav className="max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="font-display font-bold text-xl tracking-tight text-foreground hover:text-accent transition-colors">
            Abuzar<span className="text-accent">.</span>
          </Link>

          {/* Desktop Nav */}
          <ul className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={cn(
                    'text-sm font-medium transition-colors relative group',
                    pathname === link.href
                      ? 'text-accent'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {link.label}
                  {link.label === "Let's Talk" ? null : (
                    <span className={cn(
                      'absolute -bottom-0.5 left-0 h-px bg-accent transition-all duration-300',
                      pathname === link.href ? 'w-full' : 'w-0 group-hover:w-full'
                    )} />
                  )}
                </Link>
              </li>
            ))}
          </ul>

          {/* CTA + Navbar Socials + Mobile Toggle */}
          <div className="flex items-center gap-3">
            {/* Navbar social icons (desktop only) */}
            {navbarSocials.length > 0 && (
              <div className="hidden md:flex items-center gap-1.5 border-r border-border/50 pr-3 mr-1">
                {navbarSocials.map((link, i) => (
                  <a
                    key={`nav-${link.platform}-${i}`}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={link.platform}
                    className="w-7 h-7 rounded-btn flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-all duration-200"
                  >
                    <SocialIcon platform={link.platform} className="w-3.5 h-3.5" />
                  </a>
                ))}
              </div>
            )}
            <ThemeToggle />
            <Link
              href="/contact"
              className="hidden md:inline-flex h-9 px-5 bg-primary text-primary-foreground text-sm font-display font-medium rounded-btn hover:bg-primary/90 transition-colors items-center"
            >
              Hire Me
            </Link>
            <button
              className="md:hidden p-2 text-foreground hover:bg-secondary rounded-btn transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </nav>
      </motion.header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="fixed top-16 left-0 right-0 z-40 glass border-b border-border/50 shadow-lg md:hidden"
          >
            <ul className="flex flex-col py-4 px-6 gap-1">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={cn(
                      'block py-3 text-base font-medium transition-colors border-b border-border/30 last:border-0',
                      pathname === link.href ? 'text-accent' : 'text-foreground hover:text-accent'
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              {/* Mobile social icons row */}
              {navbarSocials.length > 0 && (
                <li className="pt-3 mt-1 border-t border-border/30 flex items-center gap-2 flex-wrap">
                  {navbarSocials.map((link, i) => (
                    <a
                      key={`mob-${link.platform}-${i}`}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={link.platform}
                      className="w-8 h-8 rounded-btn border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-all"
                    >
                      <SocialIcon platform={link.platform} className="w-3.5 h-3.5" />
                    </a>
                  ))}
                </li>
              )}
              <li className="pt-3 mt-2 border-t border-border/30 flex items-center justify-between">
                <span className="text-sm font-medium text-muted-foreground">Appearance</span>
                <ThemeToggle />
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

