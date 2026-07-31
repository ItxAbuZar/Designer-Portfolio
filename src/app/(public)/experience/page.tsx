import type { Metadata } from 'next';
import { Briefcase, GraduationCap, Award, Code2 } from 'lucide-react';
import {
  getWorkExperiences,
  getEducationItems,
  getCertifications,
  getSkills,
  getSoftwareTools,
} from '@/lib/content';

export const metadata: Metadata = {
  title: 'Experience',
  description: 'My professional journey — work history, education, certifications, and design skills.',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function ExperiencePage() {
  const [workHistory, education, certifications, skills, software] = await Promise.all([
    getWorkExperiences(),
    getEducationItems(),
    getCertifications(),
    getSkills(),
    getSoftwareTools(),
  ]);

  return (
    <section className="py-20 md:py-28 bg-background animate-fade-in">
      <div className="max-w-6xl mx-auto px-6 lg:px-8 space-y-24">

        {/* Header */}
        <div className="max-w-2xl animate-slide-up">
          <p className="text-accent text-sm font-semibold uppercase tracking-widest mb-3">Experience</p>
          <h1 className="text-4xl sm:text-5xl font-display font-bold text-foreground leading-tight">
            Eight years of building brands that last.
          </h1>
          <p className="mt-5 text-lg text-muted-foreground leading-relaxed">
            From my first logo to complex multi-touchpoint brand systems, every project has sharpened my eye, refined my process, and deepened my understanding of what makes design truly work.
          </p>
        </div>

        {/* Work History */}
        <div className="animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-btn bg-accent/10 flex items-center justify-center text-accent">
              <Briefcase className="w-5 h-5" />
            </div>
            <h2 className="text-2xl font-display font-bold text-foreground">Work History</h2>
          </div>

          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-0 top-2 bottom-2 w-px bg-border hidden md:block ml-5" />

            <div className="space-y-10">
              {workHistory.map((job: any, index: number) => (
                <div key={job.id || index} className="md:pl-16 relative">
                  {/* Dot */}
                  <div className="absolute left-0 top-1.5 w-11 h-11 rounded-full border-2 border-accent bg-background hidden md:flex items-center justify-center">
                    <div className="w-3 h-3 rounded-full bg-accent" />
                  </div>

                  <div className="rounded-card border border-border bg-card p-7 shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all duration-300">
                    <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                      <div>
                        <h3 className="text-xl font-display font-semibold text-foreground">{job.role}</h3>
                        <p className="text-accent font-medium mt-0.5">{job.company}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <span className="inline-block px-3 py-1 bg-secondary rounded-full text-xs font-medium text-muted-foreground">
                          {job.type}
                        </span>
                        <p className="text-sm text-muted-foreground mt-1.5">{job.period}</p>
                      </div>
                    </div>

                    <p className="text-muted-foreground text-sm leading-relaxed mb-5">{job.description}</p>

                    {job.achievements && job.achievements.length > 0 && (
                      <ul className="space-y-2">
                        {job.achievements.map((achievement: string, i: number) => (
                          <li key={i} className="flex items-start gap-2.5 text-sm text-foreground">
                            <span className="text-accent mt-1 flex-shrink-0">•</span>
                            {achievement}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Education */}
        <div className="animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-btn bg-accent/10 flex items-center justify-center text-accent">
              <GraduationCap className="w-5 h-5" />
            </div>
            <h2 className="text-2xl font-display font-bold text-foreground">Education</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {education.map((edu: any, index: number) => (
              <div key={edu.id || index} className="rounded-card border border-border bg-card p-7 shadow-sm hover:shadow-md transition-shadow">
                <p className="text-accent text-xs font-semibold uppercase tracking-wider mb-2">{edu.year}</p>
                <h3 className="text-lg font-display font-semibold text-foreground">{edu.degree}</h3>
                <p className="text-accent/80 font-medium text-sm mt-1">{edu.institution}</p>
                <p className="text-muted-foreground text-sm leading-relaxed mt-4">{edu.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Certifications */}
        <div className="animate-slide-up" style={{ animationDelay: '0.3s' }}>
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-btn bg-accent/10 flex items-center justify-center text-accent">
              <Award className="w-5 h-5" />
            </div>
            <h2 className="text-2xl font-display font-bold text-foreground">Certifications</h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {certifications.map((cert: any, index: number) => (
              <div
                key={cert.id || index}
                className="rounded-card border border-border bg-card p-6 shadow-sm hover:border-accent/30 transition-colors"
              >
                <p className="text-accent text-xs font-semibold uppercase tracking-wider mb-2">{cert.year}</p>
                <h3 className="text-base font-display font-semibold text-foreground leading-snug">{cert.title}</h3>
                <p className="text-muted-foreground text-sm mt-2">{cert.issuer}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Skills */}
        <div className="animate-slide-up" style={{ animationDelay: '0.4s' }}>
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-btn bg-accent/10 flex items-center justify-center text-accent">
              <Code2 className="w-5 h-5" />
            </div>
            <h2 className="text-2xl font-display font-bold text-foreground">Skills & Expertise</h2>
          </div>

          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-6">
            {skills.map((skillGroup: any, index: number) => (
              <div key={skillGroup.id || index} className="rounded-card border border-border bg-card p-6 shadow-sm hover:shadow-md transition-shadow">
                <h3 className="text-sm font-semibold uppercase tracking-widest text-accent mb-4">
                  {skillGroup.category}
                </h3>
                {skillGroup.items && (
                  <ul className="space-y-2.5">
                    {skillGroup.items.map((item: string) => (
                      <li key={item} className="flex items-center gap-2 text-sm text-foreground">
                        <span className="w-1.5 h-1.5 rounded-full bg-accent flex-shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Software */}
        <div className="animate-slide-up" style={{ animationDelay: '0.5s' }}>
          <h2 className="text-2xl font-display font-bold text-foreground mb-10">Design Software</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {software.map((tool: any, index: number) => (
              <div key={tool.id || index} className="rounded-card border border-border bg-card p-6 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <span className="font-display font-semibold text-foreground">{tool.name}</span>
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

      </div>
    </section>
  );
}
