import type { Metadata } from 'next';
import Link from 'next/link';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { Plus } from 'lucide-react';
import { TestimonialsTable } from './TestimonialsTable';

export const metadata: Metadata = { title: 'Testimonials' };

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function TestimonialsPage() {
  const { data: testimonials } = await supabaseAdmin
    .from('testimonials')
    .select('id, client_name, client_company, rating, status, is_featured, created_at')
    .order('created_at', { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Testimonials</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{(testimonials ?? []).length} client reviews</p>
        </div>
        <Link
          href="/admin/testimonials/new"
          className="inline-flex items-center gap-2 h-10 px-5 bg-primary text-primary-foreground text-sm font-display font-medium rounded-btn hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Testimonial
        </Link>
      </div>
      <TestimonialsTable testimonials={testimonials ?? []} />
    </div>
  );
}
