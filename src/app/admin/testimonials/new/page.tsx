import type { Metadata } from 'next';
import { TestimonialForm } from '../TestimonialForm';

export const metadata: Metadata = { title: 'New Testimonial' };
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default function NewTestimonialPage() {
  return (
    <div>
      <h1 className="text-2xl font-display font-bold text-foreground mb-6">New Testimonial</h1>
      <TestimonialForm />
    </div>
  );
}
