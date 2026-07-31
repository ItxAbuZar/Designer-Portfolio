'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Download, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';

interface Slide {
  id: string;
  image_url: string;
  title: string;
  subtitle: string;
  is_active: boolean;
  opacity?: number;
}

interface PersonImage {
  image_url: string;
  cut_style: 'polygon' | 'angled' | 'hexagon' | 'circle' | 'diamond' | 'squircleNotch' | 'squircle' | 'organicBlob' | 'smoothBadge';
  location_badge?: string;
}

const shapeStyles = {
  polygon: { type: 'clip', value: 'polygon(15% 0%, 100% 8%, 85% 95%, 5% 82%)', className: '' },
  angled: { type: 'clip', value: 'polygon(0% 15%, 100% 0%, 100% 85%, 0% 100%)', className: '' },
  hexagon: { type: 'clip', value: 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)', className: '' },
  circle: { type: 'clip', value: 'ellipse(50% 50% at 50% 50%)', className: '' },
  diamond: { type: 'clip', value: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)', className: '' },

  squircleNotch: { type: 'mask', value: '', className: 'mask-squircle-notch' },
  squircle: { type: 'mask', value: '', className: 'mask-squircle' },
  organicBlob: { type: 'mask', value: '', className: 'mask-blob' },
  smoothBadge: { type: 'mask', value: '', className: 'mask-badge' },
};

export function HeroSection({
  carousel,
  personImage,
  resumeUrl,
}: {
  carousel: Slide[];
  personImage: PersonImage;
  resumeUrl: string;
}) {
  const activeSlides = (carousel || []).filter(s => s.is_active && s.image_url);
  const [currentIdx, setCurrentIdx] = useState(0);

  // Auto-advance slides
  useEffect(() => {
    if (activeSlides.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIdx(prev => (prev + 1) % activeSlides.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [activeSlides.length]);

  const prevSlide = () => {
    if (activeSlides.length === 0) return;
    setCurrentIdx(prev => (prev - 1 + activeSlides.length) % activeSlides.length);
  };

  const nextSlide = () => {
    if (activeSlides.length === 0) return;
    setCurrentIdx(prev => (prev + 1) % activeSlides.length);
  };

  const currentSlide = activeSlides[currentIdx];

  const selectedStyle = shapeStyles[personImage?.cut_style || 'polygon'] || shapeStyles.polygon;
  const isClip = selectedStyle.type === 'clip';
  const containerStyle = isClip ? { clipPath: selectedStyle.value } : {};
  const containerClass = isClip ? '' : selectedStyle.className;

  return (
    <section className="relative min-h-[calc(100vh-64px)] flex items-center overflow-hidden bg-background">
      {/* Background Radial Glow */}
      <div
        aria-hidden
        className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(108,117,125,0.04) 0%, transparent 70%)',
        }}
      />

      {/* BACKGROUND CAROUSEL (if active slides exist) */}
      {activeSlides.length > 0 && (
        <div className="absolute inset-0 z-0 ">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide.id}
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{
                opacity: (currentSlide.opacity !== undefined ? currentSlide.opacity : 70) / 100,
                scale: 1,
                transition: { duration: 1.2, ease: 'easeOut' },
              }}
              exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.8 } }}
              className="absolute inset-0"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={currentSlide.image_url}
                alt="Background Slide"
                className="w-full h-full object-cover select-none"
              />
            </motion.div>
          </AnimatePresence>
          {/* Vignette mask */}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
        </div>
      )}

      {/* MAIN HERO GRID */}
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-20 w-full relative z-10 grid lg:grid-cols-[1.2fr_0.8fr] gap-12 items-center" >
        {/* Left: Text & CTAs */}
        <div className="space-y-8 max-w-3xl">
          <div>
            <span className="inline-flex items-center gap-2 bg-accent/10 text-accent border border-accent/20 rounded-full px-4 py-1.5 text-sm font-medium mb-4">
              <span className="w-2 h-2 bg-accent rounded-full animate-pulse" />
              Available for freelance projects
            </span>
          </div>

          <div className="min-h-[140px] sm:min-h-[220px] flex flex-col justify-center">
            {activeSlides.length > 0 ? (
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSlide.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-4"
                >
                  <h1 className="text-4xl sm:text-6xl xl:text-7xl font-display font-bold tracking-tight text-foreground leading-[1.1]">
                    {currentSlide.title || 'Crafting Brands'}
                  </h1>
                  <p className="text-lg sm:text-xl text-muted-foreground leading-relaxed max-w-xl">
                    {currentSlide.subtitle || 'Thoughtful design systems and packaging.'}
                  </p>
                </motion.div>
              </AnimatePresence>
            ) : (
              <div className="space-y-4">
                <h1 className="text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-display font-bold tracking-tight text-foreground leading-[1.05]">
                  Crafting Brands
                  <br />
                  <span className="text-accent">That Speak</span>
                  <br />
                  Louder
                </h1>
                <p className="text-lg sm:text-xl text-muted-foreground leading-relaxed max-w-xl">
                  I design thoughtful brand systems, packaging, and digital experiences that help ambitious companies look sharper and feel more memorable.
                </p>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-4">
            <Link
              href="/portfolio"
              className="inline-flex items-center gap-2 h-12 px-7 bg-primary text-primary-foreground font-display font-medium rounded-btn hover:bg-primary/90 transition-all hover:gap-3 duration-300"
            >
              View My Work
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href={resumeUrl || '#'}
              download
              className="inline-flex items-center gap-2 h-12 px-7 border border-border text-foreground font-display font-medium rounded-btn hover:bg-secondary transition-colors"
            >
              <Download className="w-4 h-4" />
              Download CV
            </a>
          </div>

          {/* Slider controls (if multiple slides active) */}
          {activeSlides.length > 1 && (
            <div className="flex items-center gap-3 pt-4">
              <button
                onClick={prevSlide}
                className="w-9 h-9 rounded-btn border border-border flex items-center justify-center hover:bg-secondary hover:text-foreground transition-colors text-muted-foreground"
              >
                <ChevronLeft className="w-4.5 h-4.5" />
              </button>
              <span className="text-xs font-semibold text-muted-foreground tracking-wider uppercase select-none">
                {currentIdx + 1} / {activeSlides.length}
              </span>
              <button
                onClick={nextSlide}
                className="w-9 h-9 rounded-btn border border-border flex items-center justify-center hover:bg-secondary hover:text-foreground transition-colors text-muted-foreground"
              >
                <ChevronRight className="w-4.5 h-4.5" />
              </button>
            </div>
          )}

          {/* Experience stats */}
          <div className="pt-8 border-t border-border/50 grid grid-cols-3 gap-6 max-w-md">
            {[
              { value: '50+', label: 'Delivered' },
              { value: '30+', label: 'Happy Clients' },
              { value: '5+', label: 'Years Exp.' },
            ].map(({ value, label }) => (
              <div key={label}>
                <p className="text-2xl font-display font-bold text-foreground">{value}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Floated Portrait Picture with designed cuts */}
        <div className="flex justify-center lg:justify-end relative">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-[340px] sm:max-w-[380px] aspect-square flex items-center justify-center"
          >
            {/* Background design cuts / geometry layers */}
            <div
              className={`absolute inset-0 bg-accent/5 pointer-events-none transition-all duration-700 ${containerClass}`}
              style={{
                ...containerStyle,
                transform: 'scale(1.05) rotate(3deg)',
              }}
            />
            <div
              className={`absolute inset-0 bg-border pointer-events-none transition-all duration-700 ${containerClass}`}
              style={{
                ...containerStyle,
                transform: 'scale(1.02) rotate(-2deg)',
              }}
            />

            {/* Floated Profile Image Container */}
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className={`absolute inset-0 bg-card border border-border overflow-hidden transition-all duration-700 shadow-xl ${containerClass}`}
              style={{
                ...containerStyle,
              }}
            >
              {personImage?.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={personImage.image_url}
                  alt="Abuzar Portfolio Profile"
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                />
              ) : (
                // Default placeholder/fallback avatar if not uploaded yet
                <div className="w-full h-full bg-gradient-to-br from-accent/20 to-primary/10 flex flex-col items-center justify-center text-center p-6">
                  <span className="text-6xl mb-2 select-none opacity-40">✦</span>
                  <p className="text-sm font-display font-medium text-foreground">Upload profile picture</p>
                  <p className="text-xs text-muted-foreground mt-1">Managed via Site Settings</p>
                </div>
              )}
            </motion.div>

            {/* Status Indicator Dot if Squircle with Notch is selected */}
            {personImage?.cut_style === 'squircleNotch' && (
              <span className="absolute w-5 h-5 bg-green-500 border-2 border-background rounded-full right-[3%] bottom-[3%] z-20 animate-pulse shadow-md" />
            )}

            {/* Floating micro-badges */}
            <motion.div
              animate={{ y: [0, 8, 0], x: [0, -4, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
              className="absolute -top-4 -left-4 glass border border-border p-3.5 rounded-card shadow-lg hidden sm:block max-w-[120px] pointer-events-none"
            >
              <Sparkles className="w-5 h-5 text-accent mb-1.5" />
              <p className="text-[10px] font-bold text-foreground leading-snug">Premium Brand Strategy</p>
            </motion.div>

            <motion.div
              animate={{ y: [0, -8, 0], x: [0, 4, 0] }}
              transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
              className="absolute -bottom-4 -right-4 bg-primary text-primary-foreground p-3.5 rounded-card shadow-lg hidden sm:block pointer-events-none"
            >
              <p className="text-[10px] font-bold tracking-wider uppercase opacity-60">Located In</p>
              <p className="text-xs font-bold mt-0.5">{personImage?.location_badge || 'Dubai, UAE'}</p>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
