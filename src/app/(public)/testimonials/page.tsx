import type { Metadata } from 'next';
import { getFeaturedTestimonials } from '@/lib/content';
import { Star } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Testimonials',
  description: 'What clients say about working with me — real feedback from real projects.',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const allTestimonials = [
  {
    id: 't1',
    client_name: 'Mina Chen',
    client_title: 'Founder',
    client_company: 'Northstar Studio',
    content:
      'Abuzar translated our vision into a brand system that feels both premium and deeply human. Every detail was intentional, from the type pairing to the colour palette. He clearly thinks in systems, not just aesthetics.',
    rating: 5,
    project: 'Brand Identity',
  },
  {
    id: 't2',
    client_name: 'Daniel Rivera',
    client_title: 'Product Director',
    client_company: 'Flux Labs',
    content:
      'The launch experience was just as polished as the design itself. Abuzar brought a level of strategic clarity that made every decision feel grounded and purposeful. The care for detail made the partnership effortless.',
    rating: 5,
    project: 'UI/UX Design',
  },
  {
    id: 't3',
    client_name: 'Sara Al-Mansouri',
    client_title: 'Marketing Director',
    client_company: 'Aster Labs',
    content:
      'Our packaging refresh exceeded every expectation. Shelf presence improved dramatically and the brand now feels like it belongs in the premium tier. Abuzar just gets it — he understands the business side, not just the visual side.',
    rating: 5,
    project: 'Packaging Design',
  },
  {
    id: 't4',
    client_name: 'James Okafor',
    client_title: 'CEO',
    client_company: 'Orion Ventures',
    content:
      'I was impressed by how quickly Abuzar understood our positioning and turned it into a coherent visual story. The brand we got wasn\'t just beautiful — it was strategically sound. I\'d recommend him to any founder who takes their brand seriously.',
    rating: 5,
    project: 'Brand Identity',
  },
  {
    id: 't5',
    client_name: 'Layla Hassan',
    client_title: 'Creative Lead',
    client_company: 'Bloom Agency',
    content:
      'Working with Abuzar felt more like a collaboration than a client-designer transaction. He pushed back when needed and delivered well beyond the brief. Genuinely one of the best creative partners I\'ve had.',
    rating: 5,
    project: 'Brand Identity',
  },
  {
    id: 't6',
    client_name: 'Thomas Müller',
    client_title: 'Head of Product',
    client_company: 'Kova Digital',
    content:
      'The UI system Abuzar designed for us became the backbone of our entire product experience. Clean, scalable, and thoughtful — it\'s aged really well as we\'ve grown. We still reference the same component library he delivered today.',
    rating: 5,
    project: 'UI/UX Design',
  },
];

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={`w-4 h-4 ${i < rating ? 'fill-accent text-accent' : 'text-muted-foreground/30'}`}
        />
      ))}
    </div>
  );
}

export default async function TestimonialsPage() {
  // Try to get from DB, fall back to static data
  let testimonials = await getFeaturedTestimonials(10);

  // If DB returned data, merge with the display format; otherwise use static
  const displayTestimonials =
    testimonials.length > 0
      ? testimonials.map((t) => ({
          id: t.id,
          client_name: t.client_name,
          client_title: t.client_title,
          client_company: t.client_company,
          content: t.content,
          rating: t.rating,
          project: null,
        }))
      : allTestimonials;

  return (
    <section className="py-20 md:py-28">
      <div className="max-w-6xl mx-auto px-6 lg:px-8">

        {/* Header */}
        <div className="max-w-2xl mb-16">
          <p className="text-accent text-sm font-semibold uppercase tracking-widest mb-3">Testimonials</p>
          <h1 className="text-4xl sm:text-5xl font-display font-bold text-foreground leading-tight">
            What clients say about working with me.
          </h1>
          <p className="mt-5 text-lg text-muted-foreground leading-relaxed">
            Design is only as good as the outcome it creates. Here's what the people behind the projects have to say.
          </p>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-6 mb-16 max-w-lg">
          {[
            { value: '50+', label: 'Projects' },
            { value: '4.9', label: 'Avg. Rating' },
            { value: '100%', label: 'Satisfaction' },
          ].map(({ value, label }) => (
            <div key={label} className="text-center">
              <p className="text-3xl font-display font-bold text-foreground">{value}</p>
              <p className="text-sm text-muted-foreground mt-1">{label}</p>
            </div>
          ))}
        </div>

        {/* Testimonials Grid */}
        <div className="columns-1 md:columns-2 xl:columns-3 gap-6 space-y-6">
          {displayTestimonials.map((testimonial) => (
            <blockquote
              key={testimonial.id}
              className="break-inside-avoid rounded-card border border-border bg-card p-7 shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all duration-300"
            >
              <StarRating rating={testimonial.rating} />

              <p className="mt-5 text-foreground leading-relaxed text-[15px]">
                &ldquo;{testimonial.content}&rdquo;
              </p>

              <footer className="mt-6 flex items-start justify-between gap-3">
                <div>
                  <p className="font-display font-semibold text-foreground">{testimonial.client_name}</p>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {testimonial.client_title}
                    {testimonial.client_title && testimonial.client_company ? ', ' : ''}
                    {testimonial.client_company}
                  </p>
                </div>
                {testimonial.project && (
                  <span className="flex-shrink-0 text-xs font-medium px-2.5 py-1 bg-accent/10 text-accent rounded-full">
                    {testimonial.project}
                  </span>
                )}
              </footer>
            </blockquote>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-20 rounded-card bg-primary text-primary-foreground p-10 text-center">
          <h2 className="text-3xl font-display font-bold mb-3">Ready to be next?</h2>
          <p className="text-primary-foreground/70 mb-8 max-w-lg mx-auto">
            Let's create something you'll be proud to show off. Every project starts with a conversation.
          </p>
          <a
            href="/contact"
            className="inline-flex items-center gap-2 px-7 h-12 bg-accent text-white font-display font-semibold rounded-btn hover:bg-accent/90 transition-colors"
          >
            Start a Project
          </a>
        </div>

      </div>
    </section>
  );
}
