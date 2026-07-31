import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import {
  getAboutContent,
  getWorkExperiences,
  getSkills,
  getSoftwareTools,
} from '@/lib/content';

export const metadata: Metadata = {
  title: 'About',
  description: 'Learn about my background, design philosophy, skills, and what drives my creative work.',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function AboutPage() {
  const [aboutContent, work, skills, software] = await Promise.all([
    getAboutContent(),
    getWorkExperiences(),
    getSkills(),
    getSoftwareTools(),
  ]);

  const {
    title,
    subtitle,
    bio_secondary,
    highlights,
    stats,
    mission,
    vision,
    values,
    interests,
  } = aboutContent;

  return (
    <section className="py-20 md:py-28">
      <div className="max-w-6xl mx-auto px-6 lg:px-8 space-y-24">

        {/* Hero intro */}
        <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-12 items-start">
          <div>
            <p className="text-accent text-sm font-semibold uppercase tracking-widest mb-3">About</p>
            <h1 className="text-4xl sm:text-5xl font-display font-bold text-foreground leading-tight">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-6 text-lg text-muted-foreground leading-relaxed">
                {subtitle}
              </p>
            )}
            {bio_secondary && (
              <p className="mt-4 text-muted-foreground leading-relaxed">
                {bio_secondary}
              </p>
            )}
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 h-11 px-6 bg-primary text-primary-foreground font-display font-medium rounded-btn hover:bg-primary/90 transition-all hover:gap-3 duration-300"
              >
                Work With Me
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/portfolio"
                className="inline-flex items-center gap-2 h-11 px-6 border border-border text-foreground font-display font-medium rounded-btn hover:bg-secondary transition-colors"
              >
                View Portfolio
              </Link>
            </div>
          </div>

          <div className="rounded-card border border-border bg-card p-8 shadow-sm">
            <h2 className="text-xl font-display font-semibold text-foreground">What I bring</h2>
            <ul className="mt-5 space-y-3 text-sm text-muted-foreground">
              {highlights.map((item, idx) => (
                <li key={idx} className="flex gap-2.5">
                  <span className="text-accent mt-1 flex-shrink-0">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {stats.length > 0 && (
              <div className="mt-8 pt-6 border-t border-border grid grid-cols-3 gap-4 text-center">
                {stats.map(({ value, label }, idx) => (
                  <div key={idx}>
                    <p className="text-2xl font-display font-bold text-foreground">{value}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Mission & Vision */}
        {(mission || vision) && (
          <div className="grid md:grid-cols-2 gap-8">
            {mission && (
              <div className="rounded-card border border-border bg-secondary/40 p-8">
                <h2 className="text-xl font-display font-semibold text-foreground mb-4">Mission</h2>
                <p className="text-muted-foreground leading-relaxed">{mission}</p>
              </div>
            )}
            {vision && (
              <div className="rounded-card border border-border bg-card p-8">
                <h2 className="text-xl font-display font-semibold text-foreground mb-4">Vision</h2>
                <p className="text-muted-foreground leading-relaxed">{vision}</p>
              </div>
            )}
          </div>
        )}

        {/* Design philosophy / values */}
        {values.length > 0 && (
          <div>
            <p className="text-accent text-sm font-semibold uppercase tracking-widest mb-3">Philosophy</p>
            <h2 className="text-3xl font-display font-bold text-foreground mb-10">
              How I think about design
            </h2>
            <div className="grid sm:grid-cols-2 gap-6">
              {values.map((value, idx) => (
                <div
                  key={idx}
                  className="rounded-card border border-border bg-card p-7 shadow-sm hover:border-accent/30 transition-colors"
                >
                  <h3 className="font-display font-semibold text-foreground mb-2">{value.label}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{value.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Career timeline */}
        {work.length > 0 && (
          <div>
            <p className="text-accent text-sm font-semibold uppercase tracking-widest mb-3">Journey</p>
            <h2 className="text-3xl font-display font-bold text-foreground mb-10">Experience Timeline</h2>

            <div className="relative">
              <div className="absolute left-5 top-2 bottom-2 w-px bg-border hidden md:block" />
              <div className="space-y-6">
                {work.map((item: any, index: number) => {
                  const isCurrent = (item.period || '').toLowerCase().includes('present') || index === 0;
                  return (
                    <div key={item.id || index} className="md:pl-16 relative flex items-start gap-4">
                      <div
                        className={`absolute left-0 top-1.5 w-11 h-11 rounded-full border-2 hidden md:flex items-center justify-center flex-shrink-0 ${
                          isCurrent ? 'border-accent bg-accent' : 'border-border bg-background'
                        }`}
                      >
                        <div className={`w-3 h-3 rounded-full ${isCurrent ? 'bg-white' : 'bg-muted-foreground'}`} />
                      </div>
                      <div
                        className={`w-full rounded-card border p-6 transition-all ${
                          isCurrent ? 'border-accent/40 bg-accent/5' : 'border-border bg-card'
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <p className="font-display font-semibold text-foreground">{item.role}</p>
                            <p className={`text-sm mt-0.5 ${isCurrent ? 'text-accent' : 'text-muted-foreground'}`}>
                              {item.company}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            {isCurrent && (
                              <span className="text-xs font-medium px-2 py-0.5 bg-accent text-white rounded-full">
                                Current
                              </span>
                            )}
                            <span className="text-xs text-muted-foreground">{item.period}</span>
                          </div>
                        </div>
                        {item.description && (
                          <p className="text-sm text-muted-foreground mt-3 leading-relaxed">{item.description}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Skills */}
        {skills.length > 0 && (
          <div>
            <p className="text-accent text-sm font-semibold uppercase tracking-widest mb-3">Skills</p>
            <h2 className="text-3xl font-display font-bold text-foreground mb-10">Areas of Expertise</h2>
            <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-6">
              {skills.map((skillGroup: any) => (
                <div key={skillGroup.id || skillGroup.category} className="rounded-card border border-border bg-card p-6 shadow-sm">
                  <h3 className="text-sm font-semibold uppercase tracking-widest text-accent mb-4">
                    {skillGroup.category}
                  </h3>
                  <ul className="space-y-2.5">
                    {(skillGroup.items || []).map((item: string) => (
                      <li key={item} className="flex items-center gap-2 text-sm text-foreground">
                        <span className="w-1.5 h-1.5 rounded-full bg-accent flex-shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Software */}
        {software.length > 0 && (
          <div>
            <p className="text-accent text-sm font-semibold uppercase tracking-widest mb-3">Tools</p>
            <h2 className="text-3xl font-display font-bold text-foreground mb-10">Design Software</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {software.map((tool: any) => (
                <div key={tool.id || tool.name} className="rounded-card border border-border bg-card p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <span className="text-accent text-lg">✦</span>
                      <span className="font-display font-semibold text-foreground">{tool.name}</span>
                    </div>
                    <span className="text-sm text-accent font-semibold">{tool.proficiency}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
                    <div
                      className="h-full bg-accent rounded-full transition-all duration-700"
                      style={{ width: `${tool.proficiency}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Interests */}
        {interests.length > 0 && (
          <div>
            <h2 className="text-2xl font-display font-bold text-foreground mb-6">Personal Interests</h2>
            <div className="flex flex-wrap gap-3">
              {interests.map((interest, idx) => (
                <span
                  key={idx}
                  className="rounded-full border border-border bg-secondary px-4 py-2 text-sm text-foreground hover:border-accent/30 transition-colors"
                >
                  {interest}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* CTA */}
        <div className="rounded-card bg-primary text-primary-foreground p-10 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-display font-bold">Let&apos;s work together.</h2>
            <p className="text-primary-foreground/70 mt-1">I&apos;m currently available for new projects.</p>
          </div>
          <Link
            href="/contact"
            className="flex-shrink-0 inline-flex items-center gap-2 h-12 px-7 bg-accent text-white font-display font-semibold rounded-btn hover:bg-accent/90 transition-all hover:gap-3 duration-300 whitespace-nowrap"
          >
            Start a Project
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

      </div>
    </section>
  );
}
