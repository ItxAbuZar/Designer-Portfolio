import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'About',
  description: 'Learn about my background, design philosophy, skills, and what drives my creative work.',
};

const highlights = [
  'Brand systems for startups and established teams',
  'Packaging design that performs on shelf and online',
  'High-conversion digital products and web experiences',
  'Strategic design thinking, not just visual execution',
];

const values = [
  { label: 'Clarity over clutter', description: 'Every element must earn its place. If it doesn\'t communicate, it gets removed.' },
  { label: 'Strategy-led storytelling', description: 'Design without strategy is decoration. I start every project by understanding the business goal.' },
  { label: 'Refined execution', description: 'The gap between good and great lives in the details — type, spacing, rhythm, and polish.' },
  { label: 'Fast communication', description: 'I treat clients as partners. You\'ll always know where we are, and you\'ll always hear from me promptly.' },
];

const skills = [
  { category: 'Branding', items: ['Brand Identity', 'Logo Design', 'Visual Systems', 'Brand Guidelines', 'Positioning'] },
  { category: 'Packaging', items: ['Retail Packaging', 'Label Design', 'Dieline Production', 'Structural Concepts'] },
  { category: 'Digital', items: ['UI Design', 'UX Research', 'Wireframing', 'Prototyping', 'Component Systems'] },
  { category: 'Print', items: ['Editorial Design', 'Book Covers', 'Presentations', 'Marketing Collateral'] },
];

const software = [
  { name: 'Illustrator', proficiency: 98, icon: '✦' },
  { name: 'Photoshop', proficiency: 95, icon: '◌' },
  { name: 'Figma', proficiency: 92, icon: '⬢' },
  { name: 'InDesign', proficiency: 90, icon: '⊡' },
  { name: 'After Effects', proficiency: 75, icon: '◎' },
  { name: 'Adobe XD', proficiency: 85, icon: '⊕' },
];

const timeline = [
  { year: '2021 – Now', role: 'Senior Brand Designer', company: 'Freelance / Independent', current: true },
  { year: '2019 – 2021', role: 'Graphic Designer', company: 'Creative Studio XYZ', current: false },
  { year: '2018 – 2019', role: 'Junior Designer', company: 'Pixel & Co.', current: false },
  { year: '2018', role: 'Graduate', company: 'National College of Arts — B.Design', current: false },
];

const interests = [
  'Typography', 'Archival Photography', 'Brand History', 'Architecture',
  'Film Scores', 'Packaging Archaeology', 'Minimal Living',
];

export default function AboutPage() {
  return (
    <section className="py-20 md:py-28">
      <div className="max-w-6xl mx-auto px-6 lg:px-8 space-y-24">

        {/* Hero intro */}
        <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-12 items-start">
          <div>
            <p className="text-accent text-sm font-semibold uppercase tracking-widest mb-3">About</p>
            <h1 className="text-4xl sm:text-5xl font-display font-bold text-foreground leading-tight">
              Designing brands that feel unmistakably premium.
            </h1>
            <p className="mt-6 text-lg text-muted-foreground leading-relaxed">
              I&apos;m a multidisciplinary designer focused on creating visual systems that connect strategy, storytelling, and execution. My work sits at the intersection of branding, packaging, and digital product design — built for founders and teams who understand that how you look shapes how you&apos;re perceived.
            </p>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              Over the past eight years I&apos;ve worked with early-stage startups, established agencies, and ambitious entrepreneurs across the UAE, UK, USA, and Pakistan. Each project starts with listening, not sketching.
            </p>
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
              {highlights.map((item) => (
                <li key={item} className="flex gap-2.5">
                  <span className="text-accent mt-1 flex-shrink-0">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 pt-6 border-t border-border grid grid-cols-3 gap-4 text-center">
              {[
                { value: '50+', label: 'Projects' },
                { value: '5+', label: 'Years' },
                { value: '30+', label: 'Clients' },
              ].map(({ value, label }) => (
                <div key={label}>
                  <p className="text-2xl font-display font-bold text-foreground">{value}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Mission & Philosophy */}
        <div className="grid md:grid-cols-2 gap-8">
          <div className="rounded-card border border-border bg-secondary/40 p-8">
            <h2 className="text-xl font-display font-semibold text-foreground mb-4">Mission</h2>
            <p className="text-muted-foreground leading-relaxed">
              To help ambitious companies build visual identities that feel like they were inevitable — where every design decision traces back to a clear intention, and the result feels both effortless and powerful.
            </p>
          </div>
          <div className="rounded-card border border-border bg-card p-8">
            <h2 className="text-xl font-display font-semibold text-foreground mb-4">Vision</h2>
            <p className="text-muted-foreground leading-relaxed">
              A world where small businesses and startups have access to the same quality of thinking and craft that traditionally only large companies with big budgets could afford.
            </p>
          </div>
        </div>

        {/* Design philosophy / values */}
        <div>
          <p className="text-accent text-sm font-semibold uppercase tracking-widest mb-3">Philosophy</p>
          <h2 className="text-3xl font-display font-bold text-foreground mb-10">
            How I think about design
          </h2>
          <div className="grid sm:grid-cols-2 gap-6">
            {values.map((value) => (
              <div key={value.label} className="rounded-card border border-border bg-card p-7 shadow-sm hover:border-accent/30 transition-colors">
                <h3 className="font-display font-semibold text-foreground mb-2">{value.label}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{value.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Career timeline */}
        <div>
          <p className="text-accent text-sm font-semibold uppercase tracking-widest mb-3">Journey</p>
          <h2 className="text-3xl font-display font-bold text-foreground mb-10">Experience Timeline</h2>

          <div className="relative">
            <div className="absolute left-5 top-2 bottom-2 w-px bg-border hidden md:block" />
            <div className="space-y-6">
              {timeline.map((item, index) => (
                <div key={index} className="md:pl-16 relative flex items-start gap-4">
                  <div className={`absolute left-0 top-1.5 w-11 h-11 rounded-full border-2 hidden md:flex items-center justify-center flex-shrink-0 ${
                    item.current ? 'border-accent bg-accent' : 'border-border bg-background'
                  }`}>
                    <div className={`w-3 h-3 rounded-full ${item.current ? 'bg-white' : 'bg-muted-foreground'}`} />
                  </div>
                  <div className={`w-full rounded-card border p-6 transition-all ${
                    item.current ? 'border-accent/40 bg-accent/5' : 'border-border bg-card'
                  }`}>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-display font-semibold text-foreground">{item.role}</p>
                        <p className={`text-sm mt-0.5 ${item.current ? 'text-accent' : 'text-muted-foreground'}`}>{item.company}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {item.current && (
                          <span className="text-xs font-medium px-2 py-0.5 bg-accent text-white rounded-full">Current</span>
                        )}
                        <span className="text-xs text-muted-foreground">{item.year}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Skills */}
        <div>
          <p className="text-accent text-sm font-semibold uppercase tracking-widest mb-3">Skills</p>
          <h2 className="text-3xl font-display font-bold text-foreground mb-10">Areas of Expertise</h2>
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-6">
            {skills.map((skillGroup) => (
              <div key={skillGroup.category} className="rounded-card border border-border bg-card p-6 shadow-sm">
                <h3 className="text-sm font-semibold uppercase tracking-widest text-accent mb-4">
                  {skillGroup.category}
                </h3>
                <ul className="space-y-2.5">
                  {skillGroup.items.map((item) => (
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

        {/* Software */}
        <div>
          <p className="text-accent text-sm font-semibold uppercase tracking-widest mb-3">Tools</p>
          <h2 className="text-3xl font-display font-bold text-foreground mb-10">Design Software</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {software.map((tool) => (
              <div key={tool.name} className="rounded-card border border-border bg-card p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-accent text-lg">{tool.icon}</span>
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

        {/* Interests */}
        <div>
          <h2 className="text-2xl font-display font-bold text-foreground mb-6">Personal Interests</h2>
          <div className="flex flex-wrap gap-3">
            {interests.map((interest) => (
              <span
                key={interest}
                className="rounded-full border border-border bg-secondary px-4 py-2 text-sm text-foreground hover:border-accent/30 transition-colors"
              >
                {interest}
              </span>
            ))}
          </div>
        </div>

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
