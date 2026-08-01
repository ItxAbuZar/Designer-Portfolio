import type { Metadata } from 'next';
import { ServiceForm } from '../ServiceForm';

export const metadata: Metadata = { title: 'New Service' };
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default function NewServicePage() {
  return (
    <div>
      <h1 className="text-2xl font-display font-bold text-foreground mb-6">New Service</h1>
      <ServiceForm />
    </div>
  );
}
