'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SocialIcon } from '@/components/shared/SocialIcon';

interface SocialLinkData {
  platform: string;
  url: string;
  placement: string;
  is_active: boolean;
}

interface Props {
  links: SocialLinkData[];
}

export function FloatingSocials({ links }: Props) {
  const floatingLinks = links.filter(l => l.placement === 'floating' && l.is_active);
  const [visible, setVisible] = useState(true);
  const lastScrollY = useRef(0);
  const ticking = useRef(false);

  useEffect(() => {
    const onScroll = () => {
      if (ticking.current) return;
      ticking.current = true;

      requestAnimationFrame(() => {
        const currentY = window.scrollY;
        if (currentY < 80) {
          setVisible(true);
        } else if (currentY < lastScrollY.current) {
          setVisible(true);
        } else if (currentY > lastScrollY.current + 5) {
          setVisible(false);
        }
        lastScrollY.current = currentY;
        ticking.current = false;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (floatingLinks.length === 0) return null;

  return (
    <>
      {/* Desktop: vertical side panel — right edge, vertically centered below navbar */}
      <AnimatePresence>
        {visible && (
          <motion.div
            key="floating-desktop"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            style={{ position: 'fixed', right: 16, top: '50%', transform: 'translateY(-50%)', zIndex: 40 }}
            className="hidden md:block"
          >
            <div className="bg-card/80 backdrop-blur-md border border-border/60 rounded-card p-1.5 shadow-lg flex flex-col gap-1.5">
              {floatingLinks.map((link, i) => (
                <a
                  key={`floating-d-${link.platform}-${i}`}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={link.platform}
                  className="w-9 h-9 rounded-btn flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent/10 transition-all duration-200"
                >
                  <SocialIcon platform={link.platform} className="w-4 h-4" />
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile: horizontal bottom pill — centered horizontally at bottom */}
      <AnimatePresence>
        {visible && (
          <motion.div
            key="floating-mobile"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            style={{ position: 'fixed', bottom: 16, left: '50%', transform: 'translateX(-50%)', zIndex: 40 }}
            className="block md:hidden"
          >
            <div className="bg-card/85 backdrop-blur-md border border-border/60 rounded-full px-3 py-1.5 shadow-lg flex items-center gap-2">
              {floatingLinks.map((link, i) => (
                <a
                  key={`floating-m-${link.platform}-${i}`}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={link.platform}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent/10 transition-all duration-200"
                >
                  <SocialIcon platform={link.platform} className="w-4 h-4" />
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
