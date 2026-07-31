import type { Metadata } from 'next';
import Link from 'next/link';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { Plus, Pencil, Trash2, Eye, EyeOff } from 'lucide-react';
import { ServicesTable } from './ServicesTable';

export const metadata: Metadata = { title: 'Services' };

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function ServicesPage() {
  const { data: services } = await supabaseAdmin
    .from('services')
    .select('id, title, slug, status, is_featured, sort_order, created_at')
    .order('sort_order', { ascending: true });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Services</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{(services ?? []).length} services configured</p>
        </div>
        <Link
          href="/admin/services/new"
          className="inline-flex items-center gap-2 h-10 px-5 bg-primary text-primary-foreground text-sm font-display font-medium rounded-btn hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Service
        </Link>
      </div>
      <ServicesTable services={services ?? []} />
    </div>
  );
}
