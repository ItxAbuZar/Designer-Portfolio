'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { format } from 'date-fns';
import { Pencil, Trash2, Star, Eye, EyeOff } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useRouter } from 'next/navigation';
import { ConfirmModal } from '@/components/admin/ConfirmModal';

interface Service {
  id: string;
  title: string;
  slug: string;
  status: string;
  is_featured: boolean;
  sort_order: number;
  created_at: string;
}

export function ServicesTable({ services: initial }: { services: Service[] }) {
  const [services, setServices] = useState<Service[]>(initial);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setServices(initial);
  }, [initial]);

  const handleDelete = async () => {
    if (!deletingId) return;
    setIsDeleting(true);
    try {
      const res = await fetch('/api/admin/services', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: deletingId }),
      });
      if (!res.ok) {
        const err = await res.json();
        alert(`Error deleting service: ${err.error || 'Failed'}`);
        return;
      }
      setServices((prev) => prev.filter((s) => s.id !== deletingId));
      router.refresh();
    } finally {
      setIsDeleting(false);
      setDeletingId(null);
    }
  };

  const handleToggle = async (id: string, field: 'is_featured', current: boolean) => {
    const res = await fetch('/api/admin/services', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, payload: { [field]: !current } }),
    });
    if (res.ok) {
      setServices((prev) => prev.map((s) => (s.id === id ? { ...s, [field]: !current } : s)));
      router.refresh();
    }
  };

  const handleStatusToggle = async (id: string, current: string) => {
    const next = current === 'published' ? 'draft' : 'published';
    const res = await fetch('/api/admin/services', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, payload: { status: next } }),
    });
    if (res.ok) {
      setServices((prev) => prev.map((s) => (s.id === id ? { ...s, status: next } : s)));
      router.refresh();
    }
  };

  if (services.length === 0) {
    return (
      <div className="bg-card border border-dashed border-border rounded-card py-20 text-center">
        <p className="text-muted-foreground text-sm mb-4">No services yet.</p>
        <Link href="/admin/services/new" className="text-accent text-sm hover:underline font-medium">
          Add your first service →
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-card overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-secondary/30">
            <th className="text-left py-3 px-4 font-medium text-muted-foreground">Service</th>
            <th className="text-left py-3 px-4 font-medium text-muted-foreground hidden md:table-cell">Status</th>
            <th className="text-left py-3 px-4 font-medium text-muted-foreground hidden lg:table-cell">Created</th>
            <th className="py-3 px-4 font-medium text-muted-foreground text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {services.map((svc) => (
            <tr key={svc.id} className="border-b border-border/50 last:border-0 hover:bg-secondary/20 transition-colors">
              <td className="py-3 px-4">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggle(svc.id, 'is_featured', svc.is_featured)}
                    className={cn('flex-shrink-0', svc.is_featured ? 'text-accent' : 'text-muted-foreground hover:text-accent')}
                    title={svc.is_featured ? 'Unfeature' : 'Feature'}
                  >
                    <Star className="w-4 h-4" fill={svc.is_featured ? 'currentColor' : 'none'} />
                  </button>
                  <Link href={`/admin/services/${svc.id}/edit`}
                    className="font-medium text-foreground hover:text-accent transition-colors">
                    {svc.title}
                  </Link>
                </div>
              </td>
              <td className="py-3 px-4 hidden md:table-cell">
                <button onClick={() => handleStatusToggle(svc.id, svc.status)}
                  className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium capitalize transition-colors',
                    svc.status === 'published'
                      ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400'
                      : 'bg-secondary text-muted-foreground hover:bg-accent/10 hover:text-accent'
                  )}>
                  {svc.status === 'published' ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  {svc.status}
                </button>
              </td>
              <td className="py-3 px-4 text-muted-foreground text-xs hidden lg:table-cell">
                {format(new Date(svc.created_at), 'MMM d, yyyy')}
              </td>
              <td className="py-3 px-4">
                <div className="flex items-center justify-end gap-1">
                  <Link href={`/admin/services/${svc.id}/edit`}
                    className="p-1.5 rounded hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors">
                    <Pencil className="w-4 h-4" />
                  </Link>
                  <button onClick={() => setDeletingId(svc.id)}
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
        title="Delete Service"
        description="Are you sure you want to delete this service? This action is permanent and will remove it from the database."
        confirmText="Delete Service"
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onClose={() => setDeletingId(null)}
      />
    </div>
  );
}
