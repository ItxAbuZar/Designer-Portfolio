'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { format } from 'date-fns';
import { Pencil, Eye, Copy, Trash2, Star } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useRouter } from 'next/navigation';
import { ConfirmModal } from '@/components/admin/ConfirmModal';

type ProjectStatus = 'draft' | 'published' | 'archived';

interface Project {
  id: string;
  title: string;
  slug: string;
  category: string;
  status: ProjectStatus;
  is_featured: boolean;
  sort_order: number;
  created_at: string;
  published_at: string | null;
}

const statusColors: Record<ProjectStatus, string> = {
  draft: 'bg-secondary text-muted-foreground',
  published: 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400',
  archived: 'bg-muted text-muted-foreground',
};

export function ProjectsTable({ projects: initial }: { projects: Project[] }) {
  const [projects, setProjects] = useState<Project[]>(initial);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setProjects(initial);
  }, [initial]);

  const handleDelete = async () => {
    if (!deletingId) return;
    setIsDeleting(true);
    try {
      const res = await fetch('/api/admin/projects', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: deletingId }),
      });
      if (!res.ok) {
        const err = await res.json();
        alert(`Error deleting project: ${err.error || 'Failed'}`);
        return;
      }
      setProjects((prev) => prev.filter((p) => p.id !== deletingId));
      router.refresh();
    } finally {
      setIsDeleting(false);
      setDeletingId(null);
    }
  };

  const handleDuplicate = async (project: Project) => {
    const newSlug = `${project.slug}-copy-${Date.now()}`;
    const res = await fetch('/api/admin/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: `${project.title} (Copy)`,
        slug: newSlug,
        category: project.category,
        status: 'draft',
        is_featured: false,
        sort_order: project.sort_order || 0,
      }),
    });

    if (!res.ok) {
      const err = await res.json();
      alert(`Error duplicating project: ${err.error || 'Failed'}`);
      return;
    }

    const json = await res.json();
    if (json.data) {
      setProjects((prev) => [...prev, json.data as Project]);
      router.push(`/admin/projects/${json.data.id}/edit`);
    }
  };

  const handleToggleFeatured = async (id: string, current: boolean) => {
    const res = await fetch('/api/admin/projects', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id,
        payload: { is_featured: !current }
      }),
    });

    if (!res.ok) {
      const err = await res.json();
      alert(`Error updating project: ${err.error || 'Failed'}`);
      return;
    }

    setProjects((prev) => prev.map((p) => p.id === id ? { ...p, is_featured: !current } : p));
  };

  if (projects.length === 0) {
    return (
      <div className="bg-card border border-dashed border-border rounded-card py-20 text-center">
        <p className="text-muted-foreground text-sm mb-4">No projects yet.</p>
        <Link href="/admin/projects/new" className="text-accent text-sm hover:underline font-medium">
          Create your first project →
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-card overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-secondary/30">
            <th className="text-left py-3 px-4 font-medium text-muted-foreground">Title</th>
            <th className="text-left py-3 px-4 font-medium text-muted-foreground hidden md:table-cell">Category</th>
            <th className="text-left py-3 px-4 font-medium text-muted-foreground">Status</th>
            <th className="text-left py-3 px-4 font-medium text-muted-foreground hidden lg:table-cell">Date</th>
            <th className="py-3 px-4 font-medium text-muted-foreground text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {projects.map((project) => (
            <tr key={project.id} className="border-b border-border/50 last:border-0 hover:bg-secondary/20 transition-colors">
              <td className="py-3 px-4">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleFeatured(project.id, project.is_featured)}
                    className={cn('flex-shrink-0', project.is_featured ? 'text-accent' : 'text-muted-foreground hover:text-accent')}
                    title={project.is_featured ? 'Unfeature' : 'Feature'}
                  >
                    <Star className="w-4 h-4" fill={project.is_featured ? 'currentColor' : 'none'} />
                  </button>
                  <Link
                    href={`/admin/projects/${project.id}/edit`}
                    className="font-medium text-foreground hover:text-accent transition-colors truncate max-w-[200px] block"
                  >
                    {project.title}
                  </Link>
                </div>
              </td>
              <td className="py-3 px-4 text-muted-foreground hidden md:table-cell capitalize">{project.category}</td>
              <td className="py-3 px-4">
                <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize', statusColors[project.status])}>
                  {project.status}
                </span>
              </td>
              <td className="py-3 px-4 text-muted-foreground text-xs hidden lg:table-cell">
                {format(new Date(project.created_at), 'MMM d, yyyy')}
              </td>
              <td className="py-3 px-4">
                <div className="flex items-center justify-end gap-1">
                  <Link
                    href={`/portfolio/${project.slug}`}
                    target="_blank"
                    className="p-1.5 rounded hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
                    title="Preview"
                  >
                    <Eye className="w-4 h-4" />
                  </Link>
                  <Link
                    href={`/admin/projects/${project.id}/edit`}
                    className="p-1.5 rounded hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
                    title="Edit"
                  >
                    <Pencil className="w-4 h-4" />
                  </Link>
                  <button
                    onClick={() => handleDuplicate(project)}
                    className="p-1.5 rounded hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
                    title="Duplicate"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setDeletingId(project.id)}
                    className="p-1.5 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                    title="Delete"
                  >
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
        title="Delete Project"
        description="Are you sure you want to delete this project? This action is permanent and will remove it from the database."
        confirmText="Delete Project"
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onClose={() => setDeletingId(null)}
      />
    </div>
  );
}
