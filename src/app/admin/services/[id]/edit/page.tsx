import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { ServiceForm } from '../../ServiceForm';

export const metadata: Metadata = { title: 'Edit Service' };
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function EditServicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const { data: svc } = await supabaseAdmin
    .from('services')
    .select('*')
    .eq('id', id)
    .single();

  if (!svc) notFound();

  const { data: faqsData } = await supabaseAdmin
    .from('service_faqs')
    .select('*')
    .eq('service_id', id)
    .order('sort_order', { ascending: true });

  const service = svc as any;
  const faqs = (faqsData ?? []) as any[];

  return (
    <div>
      <h1 className="text-2xl font-display font-bold text-foreground mb-6">Edit Service</h1>
      <ServiceForm
        serviceId={service.id}
        initial={{
          title: service.title,
          slug: service.slug,
          description: service.description ?? '',
          status: (service.status as 'draft' | 'published' | 'archived') ?? 'draft',
          is_featured: service.is_featured,
          icon: service.icon ?? 'Wand2',
        }}
        initialFaqs={faqs.map(f => ({ id: f.id, question: f.question, answer: f.answer }))}
      />
    </div>
  );
}
