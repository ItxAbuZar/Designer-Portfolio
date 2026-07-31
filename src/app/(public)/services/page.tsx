import type { Metadata } from 'next';
import { getPublishedServices } from '@/lib/content';
import { ServiceIcon } from '@/components/shared/ServiceIcon';

export const metadata: Metadata = {
  title: 'Services',
  description: 'Professional design services tailored to your brand.',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function ServicesPage() {
  const services = await getPublishedServices(12);

  return (
    <section className="py-20 md:py-28">
      <div className="max-w-6xl mx-auto px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-accent text-sm font-semibold uppercase tracking-widest mb-3">Services</p>
          <h1 className="text-4xl sm:text-5xl font-display font-bold text-foreground leading-tight">
            Design support for every stage of your brand.
          </h1>
          <p className="mt-5 text-lg text-muted-foreground leading-relaxed">
            From positioning to launch, I create visual systems that help brands feel coherent, credible, and memorable.
          </p>
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6 items-stretch">
          {services.map((service) => (
            <article
              key={service.id}
              className="group relative rounded-card border border-border bg-card p-8 shadow-sm hover:-translate-y-1.5 hover:shadow-lg hover:border-accent/40 transition-all duration-300 overflow-hidden flex flex-col justify-between"
            >
              <div className="w-full">
                <div className="w-12 h-12 rounded-btn bg-accent/10 flex items-center justify-center mb-6 flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                  <ServiceIcon iconName={service.icon} className="w-6 h-6 text-accent" />
                </div>
                <h2 className="text-xl font-display font-bold text-foreground leading-snug break-words group-hover:text-accent transition-colors">
                  {service.title}
                </h2>
                {service.description && (
                  <p className="mt-3 text-sm text-muted-foreground leading-relaxed break-words">
                    {service.description}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
