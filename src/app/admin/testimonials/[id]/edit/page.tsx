import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { TestimonialForm } from '../../TestimonialForm';

export const metadata: Metadata = { title: 'Edit Testimonial' };
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function EditTestimonialPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const { data } = await supabaseAdmin
    .from('testimonials')
    .select('*')
    .eq('id', id)
    .single();

  if (!data) notFound();
  
  const testimonial = data as any;

  return (
    <div>
      <h1 className="text-2xl font-display font-bold text-foreground mb-6">Edit Testimonial</h1>
      <TestimonialForm
        testimonialId={testimonial.id}
        initial={{
          client_name: testimonial.client_name,
          client_company: testimonial.client_company ?? '',
          client_title: testimonial.client_title ?? '',
          rating: testimonial.rating,
          content: testimonial.content,
          status: (testimonial.status as 'draft' | 'published' | 'archived') ?? 'draft',
          is_featured: testimonial.is_featured,
        }}
      />
    </div>
  );
}
