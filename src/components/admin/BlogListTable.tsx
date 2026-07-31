'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Edit, Trash2, Eye, Plus, Search } from 'lucide-react';
import { deleteBlogPost } from '@/app/admin/blog/actions';

interface PostItem {
  id: string;
  title: string;
  slug: string;
  published: boolean;
  published_at: string | null;
  created_at: string;
  blog_categories: {
    name: string;
  } | null;
}

export function BlogListTable({ initialPosts }: { initialPosts: PostItem[] }) {
  const [posts, setPosts] = useState<PostItem[]>(initialPosts);
  const [search, setSearch] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    setPosts(initialPosts);
  }, [initialPosts]);

  // Filter posts based on search input
  const filteredPosts = posts.filter(
    (post) =>
      post.title.toLowerCase().includes(search.toLowerCase()) ||
      (post.blog_categories?.name &&
        post.blog_categories.name.toLowerCase().includes(search.toLowerCase()))
  );

  const handleDelete = async (id: string) => {
    setIsDeleting(true);
    const res = await deleteBlogPost(id);
    setIsDeleting(false);
    setDeletingId(null);

    if (res.success) {
      setPosts(posts.filter((p) => p.id !== id));
    } else {
      alert(`Error deleting post: ${res.error}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top action bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search posts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 h-10 rounded-btn border border-border bg-card text-foreground text-sm focus:outline-none focus:border-accent transition-colors"
          />
        </div>

        {/* Create Button */}
        <Link
          href="/admin/blog/create"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-10 px-4 bg-primary text-primary-foreground font-display font-semibold text-sm rounded-btn hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Create Post
        </Link>
      </div>

      {/* Table Container */}
      <div className="rounded-card border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-border bg-secondary/30 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                <th className="px-6 py-4">Title</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Created At</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-sm text-foreground">
              {filteredPosts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-muted-foreground">
                    No articles found.
                  </td>
                </tr>
              ) : (
                filteredPosts.map((post) => (
                  <tr key={post.id} className="hover:bg-secondary/10 transition-colors">
                    <td className="px-6 py-4 font-semibold max-w-xs sm:max-w-md truncate">
                      {post.title}
                    </td>
                    <td className="px-6 py-4">
                      {post.blog_categories?.name || (
                        <span className="text-muted-foreground italic text-xs">Uncategorized</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {post.published ? (
                        <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400">
                          Published
                        </span>
                      ) : (
                        <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
                          Draft
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-muted-foreground text-xs">
                      {new Date(post.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {post.published && (
                          <Link
                            href={`/blog/${post.slug}`}
                            target="_blank"
                            className="p-1.5 border border-border bg-card rounded-btn text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                            title="Preview post"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                        )}
                        <Link
                          href={`/admin/blog/edit/${post.id}`}
                          className="p-1.5 border border-border bg-card rounded-btn text-muted-foreground hover:text-accent hover:bg-secondary transition-colors"
                          title="Edit post"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => setDeletingId(post.id)}
                          className="p-1.5 border border-border bg-card rounded-btn text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                          title="Delete post"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-card border border-border w-full max-w-sm rounded-dialog p-6 shadow-xl animate-scale-in">
            <h3 className="font-display font-bold text-lg text-foreground mb-2">Delete Article</h3>
            <p className="text-sm text-muted-foreground mb-6">
              Are you sure you want to delete this article? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                disabled={isDeleting}
                onClick={() => setDeletingId(null)}
                className="px-4 h-10 rounded-btn border border-border text-foreground hover:bg-secondary text-sm font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                disabled={isDeleting}
                onClick={() => handleDelete(deletingId)}
                className="px-4 h-10 rounded-btn bg-destructive text-destructive-foreground hover:bg-destructive/90 text-sm font-semibold transition-colors flex items-center justify-center min-w-[70px]"
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
