import Link from 'next/link';
import { ArrowRight, Download, Sparkles } from 'lucide-react';
import {
  getFeaturedTestimonials,
  getPublishedProjects,
  getPublishedServices,
  getHeroCarousel,
  getHeroPersonImage,
  getActiveResume,
  normalizeImageUrl,
} from '@/lib/content';
import { HeroSection } from '@/components/layout/HeroSection';
import { ServiceIcon } from '@/components/shared/ServiceIcon';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function HomePage() {
  const [projects, services, testimonials, carousel, personImage, resume] = await Promise.all([
    getPublishedProjects(3),
    getPublishedServices(3),
    getFeaturedTestimonials(2),
    getHeroCarousel(),
    getHeroPersonImage(),
    getActiveResume(),
  ]);

  return (
    <>
      <HeroSection
        carousel={carousel}
        personImage={personImage}
        resumeUrl={resume?.file_url || '#'}
      />

      <section className="py-24 bg-secondary/30">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-end justify-between mb-12">
            <div>
              <p className="text-accent text-sm font-semibold uppercase tracking-widest mb-2">Selected Work</p>
              <h2 className="text-3xl sm:text-4xl font-display font-bold text-foreground">Featured Projects</h2>
            </div>
            <Link
              href="/portfolio"
              className="hidden sm:inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors group"
            >
              View all projects
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <Link
                key={project.id}
                href={`/portfolio/${project.slug}`}
                className="group block rounded-card border border-border bg-card overflow-hidden hover:-translate-y-1.5 transition-all duration-300"
              >
                <div className="aspect-[4/3] bg-muted overflow-hidden">
                  {normalizeImageUrl(project.cover_image_url) ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={normalizeImageUrl(project.cover_image_url)}
                      alt={project.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-accent/10 to-accent/5">
                      <Sparkles className="w-10 h-10 text-accent/40" />
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-accent">{project.category}</p>
                  <h3 className="mt-1.5 text-lg font-display font-semibold text-foreground group-hover:text-accent transition-colors">
                    {project.title}
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                    {project.short_description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-16">
            <p className="text-accent text-sm font-semibold uppercase tracking-widest mb-2">What I Do</p>
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-foreground">Services</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service) => (
              <div
                key={service.id}
                className="group relative p-8 bg-card border border-border rounded-card hover:-translate-y-1.5 hover:shadow-lg hover:border-accent/40 transition-all duration-300 overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 rounded-btn bg-accent/10 flex items-center justify-center mb-6 flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                    <ServiceIcon iconName={service.icon} className="w-6 h-6 text-accent" />
                  </div>
                  <h3 className="text-xl font-display font-bold text-foreground mb-3 leading-snug break-words group-hover:text-accent transition-colors">
                    {service.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed break-words">
                    {service.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 bg-secondary/30">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-accent text-sm font-semibold uppercase tracking-widest mb-2">Client Voices</p>
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-foreground">Testimonials</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {testimonials.map((testimonial) => (
              <blockquote key={testimonial.id} className="rounded-card border border-border bg-card p-8 shadow-sm">
                <p className="text-lg text-foreground leading-relaxed">“{testimonial.content}”</p>
                <footer className="mt-6">
                  <p className="font-display font-semibold text-foreground">{testimonial.client_name}</p>
                  <p className="text-sm text-muted-foreground">
                    {testimonial.client_title && `${testimonial.client_title}`}
                    {testimonial.client_title && testimonial.client_company ? ', ' : ''}
                    {testimonial.client_company}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 bg-primary text-primary-foreground">
        <div className="max-w-3xl mx-auto px-6 lg:px-8 text-center">
          <h2 className="text-4xl sm:text-5xl font-display font-bold mb-6 leading-tight">
            Ready to build something<br />
            <span className="text-accent">extraordinary?</span>
          </h2>
          <p className="text-primary-foreground/70 text-lg mb-10">
            Let&apos;s discuss your project and turn your vision into a compelling design story.
          </p>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 h-13 px-8 bg-accent text-white font-display font-semibold rounded-btn hover:bg-accent/90 transition-all hover:gap-3 duration-300 text-lg"
          >
            Start a Project
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>
    </>
  );
}
