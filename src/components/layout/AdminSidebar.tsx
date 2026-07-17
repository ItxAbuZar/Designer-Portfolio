'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  FolderOpen,
  Briefcase,
  Star,
  MessageSquare,
  FileText,
  Settings,
  Mail,
  ChevronLeft,
  ChevronRight,
  LogOut,
  User,
  BookOpen,
  X,
  Award,
  Sliders,
  Share2,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { supabase } from '@/lib/supabase/client';

const navItems = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/admin/projects', label: 'Projects', icon: FolderOpen },
  { href: '/admin/services', label: 'Services', icon: Briefcase },
  { href: '/admin/testimonials', label: 'Testimonials', icon: Star },
  { href: '/admin/blog', label: 'Blog Posts', icon: BookOpen },
  { href: '/admin/experience', label: 'Experience', icon: Award },
  { href: '/admin/contact', label: 'Contact Form', icon: Sliders },
  { href: '/admin/social-links', label: 'Social Links', icon: Share2 },
  { href: '/admin/messages', label: 'Messages', icon: MessageSquare },
  { href: '/admin/resume', label: 'Resume', icon: FileText },
  { href: '/admin/smtp', label: 'SMTP Settings', icon: Mail },
  { href: '/admin/settings', label: 'Site Settings', icon: Settings },
  { href: '/admin/profile', label: 'My Profile', icon: User },
];

interface AdminSidebarProps {
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

export function AdminSidebar({ mobileOpen, setMobileOpen }: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);

  const isActive = (href: string, exact?: boolean) => {
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/auth/login');
  };

  return (
    <>
      {/* Desktop Sidebar (hidden on lg and down) */}
      <motion.aside
        animate={{ width: collapsed ? 72 : 256 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="hidden lg:flex flex-col bg-card border-r border-border h-screen sticky top-0 overflow-hidden flex-shrink-0"
      >
        {/* Logo */}
        <div className="h-16 flex items-center px-4 border-b border-border flex-shrink-0">
          <AnimatePresence mode="wait">
            {!collapsed ? (
              <motion.span
                key="full"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="font-display font-bold text-xl text-foreground"
              >
                Abuzar<span className="text-accent">.</span>
              </motion.span>
            ) : (
              <motion.span
                key="short"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="font-display font-bold text-xl text-accent"
              >
                A.
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 overflow-y-auto">
          <ul className="space-y-1 px-2">
            {navItems.map(({ href, label, icon: Icon, exact }) => (
              <li key={href}>
                <Link
                  href={href}
                  className={cn(
                    'relative flex items-center gap-3 px-3 py-2.5 rounded-btn text-sm font-medium transition-colors duration-200 z-10',
                    isActive(href, exact)
                      ? 'text-white dark:text-black font-semibold'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {isActive(href, exact) && (
                    <motion.div
                      layoutId="activeNavDesktop"
                      className="absolute inset-0 bg-black dark:bg-white rounded-btn -z-10 shadow-sm"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                  <Icon className="w-4.5 h-4.5 flex-shrink-0" />
                  <AnimatePresence>
                    {!collapsed && (
                      <motion.span
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: 'auto' }}
                        exit={{ opacity: 0, width: 0 }}
                        className="whitespace-nowrap overflow-hidden"
                      >
                        {label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Bottom: collapse toggle + sign out */}
        <div className="border-t border-border p-2 space-y-1 flex-shrink-0">
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-btn text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
          >
            <LogOut className="w-4.5 h-4.5 flex-shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="w-full flex items-center justify-center gap-3 px-3 py-2.5 rounded-btn text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            {!collapsed && <span>Collapse</span>}
          </button>
        </div>
      </motion.aside>

      {/* Mobile Drawer (visible on medium & small viewports) */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Dark Backdrop Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-black lg:hidden"
            />

            {/* Sliding Sidebar Drawer */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="fixed inset-y-0 left-0 z-50 w-64 bg-card border-r border-border flex flex-col lg:hidden"
            >
              {/* Header with X Close Button */}
              <div className="h-16 flex items-center justify-between px-4 border-b border-border flex-shrink-0">
                <span className="font-display font-bold text-xl text-foreground">
                  Abuzar<span className="text-accent">.</span>
                </span>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="p-1.5 rounded-btn hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Navigation Items */}
              <nav className="flex-1 py-4 overflow-y-auto">
                <ul className="space-y-1 px-2">
                  {navItems.map(({ href, label, icon: Icon, exact }) => (
                    <li key={href}>
                      <Link
                        href={href}
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          'relative flex items-center gap-3 px-3 py-2.5 rounded-btn text-sm font-medium transition-colors duration-200 z-10',
                          isActive(href, exact)
                            ? 'text-white dark:text-black font-semibold'
                            : 'text-muted-foreground hover:text-foreground'
                        )}
                      >
                        {isActive(href, exact) && (
                          <motion.div
                            layoutId="activeNavMobile"
                            className="absolute inset-0 bg-black dark:bg-white rounded-btn -z-10 shadow-sm"
                            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                          />
                        )}
                        <Icon className="w-4.5 h-4.5 flex-shrink-0" />
                        <span>{label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>

              {/* Drawer Bottom Actions */}
              <div className="border-t border-border p-2 space-y-1 flex-shrink-0">
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    handleSignOut();
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-btn text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
                >
                  <LogOut className="w-4.5 h-4.5 flex-shrink-0" />
                  <span>Sign Out</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
