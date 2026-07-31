'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { format } from 'date-fns';
import { Pencil, Trash2, Star } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useRouter } from 'next/navigation';
import { ConfirmModal } from '@/components/admin/ConfirmModal';

interface Testimonial {
  id: string;
  client_name: string;
  client_company: string | null;
  rating: number;
  status: string;
  is_featured: boolean;
  created_at: string;
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={cn('w-3.5 h-3.5', i <= rating ? 'text-amber-400' : 'text-border')}
          fill={i <= rating ? 'currentColor' : 'none'} />
      ))}
    </div>
  );
}

export function TestimonialsTable({ testimonials: initial }: { testimonials: Testimonial[] }) {
  const [testimonials, setTestimonials] = useState<Testimonial[]>(initial);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setTestimonials(initial);
  }, [initial]);

  const handleDelete = async () => {
    if (!deletingId) return;
    setIsDeleting(true);
    try {
      const res = await fetch('/api/admin/testimonials', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: deletingId }),
      });
      if (!res.ok) {
        const err = await res.json();
        alert(`Error deleting testimonial: ${err.error || 'Failed'}`);
        return;
      }
      setTestimonials((prev) => prev.filter((t) => t.id !== deletingId));
      router.refresh();
    } finally {
      setIsDeleting(false);
      setDeletingId(null);
    }
  };

  const handleToggleFeatured = async (id: string, current: boolean) => {
    const res = await fetch('/api/admin/testimonials', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, payload: { is_featured: !current } }),
    });
    if (res.ok) {
      setTestimonials((prev) => prev.map((t) => (t.id === id ? { ...t, is_featured: !current } : t)));
      router.refresh();
    }
  };

  const handleStatusToggle = async (id: string, current: string) => {
    const next = current === 'published' ? 'draft' : 'published';
    const res = await fetch('/api/admin/testimonials', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, payload: { status: next } }),
    });
    if (res.ok) {
      setTestimonials((prev) => prev.map((t) => (t.id === id ? { ...t, status: next } : t)));
      router.refresh();
    }
  };

  if (testimonials.length === 0) {
    return (
      <div className="bg-card border border-dashed border-border rounded-card py-20 text-center">
        <p className="text-muted-foreground text-sm mb-4">No testimonials yet.</p>
        <Link href="/admin/testimonials/new" className="text-accent text-sm hover:underline font-medium">
          Add your first testimonial →
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-card overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-secondary/30">
            <th className="text-left py-3 px-4 font-medium text-muted-foreground">Client</th>
            <th className="text-left py-3 px-4 font-medium text-muted-foreground hidden md:table-cell">Rating</th>
            <th className="text-left py-3 px-4 font-medium text-muted-foreground hidden md:table-cell">Status</th>
            <th className="py-3 px-4 font-medium text-muted-foreground text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {testimonials.map((t) => (
            <tr key={t.id} className="border-b border-border/50 last:border-0 hover:bg-secondary/20 transition-colors">
              <td className="py-3 px-4">
                <div className="flex items-center gap-2">
                  <button onClick={() => handleToggleFeatured(t.id, t.is_featured)}
                    className={cn('flex-shrink-0', t.is_featured ? 'text-accent' : 'text-muted-foreground hover:text-accent')}
                    title={t.is_featured ? 'Unfeature' : 'Feature on homepage'}>
                    <Star className="w-4 h-4" fill={t.is_featured ? 'currentColor' : 'none'} />
                  </button>
                  <div>
                    <p className="font-medium text-foreground">{t.client_name}</p>
                    {t.client_company && <p className="text-xs text-muted-foreground">{t.client_company}</p>}
                  </div>
                </div>
              </td>
              <td className="py-3 px-4 hidden md:table-cell">
                <StarRating rating={t.rating} />
              </td>
              <td className="py-3 px-4 hidden md:table-cell">
                <button onClick={() => handleStatusToggle(t.id, t.status)}
                  className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize',
                    t.status === 'published'
                      ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400'
                      : 'bg-secondary text-muted-foreground'
                  )}>
                  {t.status}
                </button>
              </td>
              <td className="py-3 px-4">
                <div className="flex items-center justify-end gap-1">
                  <Link href={`/admin/testimonials/${t.id}/edit`}
                    className="p-1.5 rounded hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors">
                    <Pencil className="w-4 h-4" />
                  </Link>
                  <button onClick={() => setDeletingId(t.id)}
                    className="p-1.5 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <ConfirmModal
        isOpen={Boolean(deletingId)}
        title="Delete Testimonial"
        description="Are you sure you want to delete this testimonial? This action is permanent and will remove it from the database."
        confirmText="Delete Testimonial"
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onClose={() => setDeletingId(null)}
      />
    </div>
  );
}
