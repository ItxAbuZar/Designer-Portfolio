'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LayoutGrid, FileText, Settings, Upload, Globe, Save, ArrowLeft, Plus, Check, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { saveBlogPost, getOrCreateCategory } from '@/app/admin/blog/actions';
import { markdownToHtml } from '@/utils/markdown';

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
}

interface BlogPostData {
  id?: string;
  category_id: string | null;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featured_image: string;
  published: boolean;
  published_at: string | null;
  seo_title: string;
  seo_description: string;
}

export function BlogForm({
  initialData,
  categories: initialCategories,
}: {
  initialData?: BlogPostData;
  categories: CategoryItem[];
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'details' | 'editor' | 'settings'>('details');
  const [categories, setCategories] = useState<CategoryItem[]>(initialCategories);
  const [formData, setFormData] = useState<BlogPostData>({
    id: initialData?.id || undefined,
    category_id: initialData?.category_id || '',
    title: initialData?.title || '',
    slug: initialData?.slug || '',
    excerpt: initialData?.excerpt || '',
    content: initialData?.content || '',
    featured_image: initialData?.featured_image || '',
    published: initialData?.published ?? false,
    published_at: initialData?.published_at ? initialData.published_at.substring(0, 10) : null,
    seo_title: initialData?.seo_title || '',
    seo_description: initialData?.seo_description || '',
  });

  const [newCategoryName, setNewCategoryName] = useState('');
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Auto-generate slug from title
  useEffect(() => {
    if (!initialData?.id && formData.title) {
      const generatedSlug = formData.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      setFormData((prev) => ({ ...prev, slug: generatedSlug }));
    }
  }, [formData.title, initialData?.id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleToggle = (name: keyof BlogPostData) => {
    setFormData((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  // Add new category inline
  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) return;
    setIsAddingCategory(true);
    const res = await getOrCreateCategory(newCategoryName);
    setIsAddingCategory(false);

    if (res.success && res.id) {
      const newCat = {
        id: res.id,
        name: newCategoryName.trim(),
        slug: newCategoryName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      };
      setCategories((prev) => [...prev, newCat]);
      setFormData((prev) => ({ ...prev, category_id: res.id as string }));
      setNewCategoryName('');
    } else {
      alert(`Error creating category: ${res.error}`);
    }
  };

  // Upload image handler
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const uploadData = new FormData();
    uploadData.append('file', file);
    uploadData.append('bucket', 'project-images');
    uploadData.append('folder', 'blog');

    try {
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: uploadData,
      });

      const data = await res.json();
      if (res.ok && data.url) {
        setFormData((prev) => ({ ...prev, featured_image: data.url }));
        setMessage({ type: 'success', text: 'Image uploaded successfully!' });
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to upload image' });
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Image upload failed' });
    } finally {
      setIsUploading(false);
    }
  };

  // Form Submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setMessage({ type: 'error', text: 'Title is required.' });
      return;
    }
    if (!formData.content.trim()) {
      setMessage({ type: 'error', text: 'Content is required.' });
      return;
    }

    setIsSaving(true);
    setMessage(null);

    const res = await saveBlogPost({
      ...formData,
      category_id: formData.category_id || null,
    });

    setIsSaving(false);

    if (res.success) {
      setMessage({ type: 'success', text: 'Article saved successfully!' });
      router.push('/admin/blog');
      router.refresh();
    } else {
      setMessage({ type: 'error', text: res.error || 'Failed to save article.' });
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Top Navigation */}
      <div className="flex items-center justify-between border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/blog"
            className="p-1.5 border border-border bg-card rounded-btn text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <h2 className="text-xl font-display font-bold text-foreground">
            {formData.id ? 'Edit Article' : 'New Article'}
          </h2>
        </div>

        <button
          onClick={handleSubmit}
          disabled={isSaving}
          className="inline-flex items-center justify-center gap-2 h-10 px-4 bg-primary text-primary-foreground font-display font-semibold text-sm rounded-btn hover:bg-primary/90 transition-all duration-150 shadow-sm"
        >
          {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {isSaving ? 'Saving...' : 'Save Article'}
        </button>
      </div>

      {/* Message Box */}
      {message && (
        <div
          className={`p-4 rounded-card border text-sm ${
            message.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30'
              : 'bg-destructive/10 text-destructive border-destructive/20'
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Tabs list */}
      <div className="flex border-b border-border">
        <button
          onClick={() => setActiveTab('details')}
          className={`flex items-center gap-2 px-6 py-3 border-b-2 text-sm font-semibold transition-all duration-200 ${
            activeTab === 'details'
              ? 'border-primary text-foreground'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          <LayoutGrid className="w-4 h-4" />
          Basic Details
        </button>
        <button
          onClick={() => setActiveTab('editor')}
          className={`flex items-center gap-2 px-6 py-3 border-b-2 text-sm font-semibold transition-all duration-200 ${
            activeTab === 'editor'
              ? 'border-primary text-foreground'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          <FileText className="w-4 h-4" />
          Content Editor
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`flex items-center gap-2 px-6 py-3 border-b-2 text-sm font-semibold transition-all duration-200 ${
            activeTab === 'settings'
              ? 'border-primary text-foreground'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          <Settings className="w-4 h-4" />
          SEO & Settings
        </button>
      </div>

      {/* Tab: Details */}
      {activeTab === 'details' && (
        <div className="space-y-6 bg-card border border-border rounded-card p-6 animate-fade-in">
          {/* Title */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-foreground">Article Title</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Why Strategy Always Precedes Design"
              className="w-full h-11 px-4 rounded-btn border border-border bg-card text-foreground focus:outline-none focus:border-accent text-sm"
              required
            />
          </div>

          {/* Slug */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-foreground">URL Slug</label>
            <input
              type="text"
              name="slug"
              value={formData.slug}
              onChange={handleChange}
              placeholder="url-slug-format"
              className="w-full h-11 px-4 rounded-btn border border-border bg-card text-foreground focus:outline-none focus:border-accent text-sm"
              required
            />
          </div>

          {/* Category Selector */}
          <div className="grid sm:grid-cols-2 gap-6 items-end">
            <div className="space-y-2">
              <label className="text-sm font-bold text-foreground">Category</label>
              <select
                name="category_id"
                value={formData.category_id || ''}
                onChange={handleChange}
                className="w-full h-11 px-4 rounded-btn border border-border bg-card text-foreground focus:outline-none focus:border-accent text-sm"
              >
                <option value="">Select a Category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Inline Add Category */}
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="New Category..."
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                className="flex-1 h-11 px-4 rounded-btn border border-border bg-card text-foreground focus:outline-none focus:border-accent text-sm"
              />
              <button
                type="button"
                onClick={handleAddCategory}
                disabled={isAddingCategory}
                className="h-11 px-4 border border-border bg-secondary hover:bg-secondary/80 rounded-btn text-foreground font-semibold text-xs transition-colors flex items-center justify-center"
              >
                {isAddingCategory ? 'Adding...' : <Plus className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Excerpt */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-foreground">Short Excerpt</label>
            <textarea
              name="excerpt"
              value={formData.excerpt}
              onChange={handleChange}
              placeholder="Provide a short summary of the article for listings..."
              rows={3}
              className="w-full p-4 rounded-btn border border-border bg-card text-foreground focus:outline-none focus:border-accent text-sm"
            />
          </div>

          {/* Featured Image */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-foreground">Featured Image</label>
            <div className="flex items-center gap-4">
              <input
                type="text"
                name="featured_image"
                value={formData.featured_image}
                onChange={handleChange}
                placeholder="Image URL or upload a file..."
                className="flex-1 h-11 px-4 rounded-btn border border-border bg-card text-foreground focus:outline-none focus:border-accent text-sm"
              />
              <label className="h-11 px-4 border border-border bg-secondary hover:bg-secondary/80 rounded-btn text-foreground font-semibold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer">
                {isUploading ? (
                  <Loader2 className="w-4 h-4 text-accent animate-spin" />
                ) : (
                  <Upload className="w-4 h-4" />
                )}
                {isUploading ? 'Uploading...' : 'Upload'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  disabled={isUploading}
                />
              </label>
            </div>
            {formData.featured_image && (
              <div className="mt-4 aspect-[21/9] w-full max-w-sm rounded-card overflow-hidden border border-border bg-secondary/10 relative">
                <img src={formData.featured_image} alt="Preview" className="w-full h-full object-cover" />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab: Editor */}
      {activeTab === 'editor' && (
        <div className="grid md:grid-cols-2 gap-6 h-[550px] animate-fade-in">
          {/* Edit TextArea */}
          <div className="flex flex-col h-full bg-card border border-border rounded-card overflow-hidden">
            <div className="px-4 py-3 bg-secondary/20 border-b border-border flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Markdown Editor</span>
            </div>
            <textarea
              name="content"
              value={formData.content}
              onChange={handleChange}
              placeholder="Write your article in markdown here..."
              className="flex-1 w-full p-4 bg-card text-foreground font-mono text-sm focus:outline-none resize-none overflow-y-auto"
            />
          </div>

          {/* Live Preview Panel */}
          <div className="flex flex-col h-full bg-card border border-border rounded-card overflow-hidden">
            <div className="px-4 py-3 bg-secondary/20 border-b border-border flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Live Preview</span>
            </div>
            <div
              className="flex-1 p-4 overflow-y-auto prose prose-slate dark:prose-invert max-w-none 
                prose-headings:font-display prose-headings:font-bold prose-headings:text-foreground
                prose-h2:text-xl prose-h2:mt-6 prose-h2:mb-3
                prose-h3:text-lg prose-h3:mt-4 prose-h3:mb-2
                prose-p:text-muted-foreground prose-p:text-sm prose-p:leading-relaxed prose-p:mb-4
                prose-ul:list-disc prose-ul:pl-5 prose-ul:mb-4 prose-ul:text-sm
                prose-li:mb-1
                prose-blockquote:border-l-4 prose-blockquote:border-accent prose-blockquote:pl-3 prose-blockquote:italic prose-blockquote:text-muted-foreground prose-blockquote:mb-4"
              dangerouslySetInnerHTML={{ __html: markdownToHtml(formData.content) }}
            />
          </div>
        </div>
      )}

      {/* Tab: Settings */}
      {activeTab === 'settings' && (
        <div className="space-y-6 bg-card border border-border rounded-card p-6 animate-fade-in">
          {/* Status Settings */}
          <div className="flex items-center justify-between p-4 border border-border rounded-card bg-secondary/10">
            <div>
              <h4 className="text-sm font-bold text-foreground">Publish Status</h4>
              <p className="text-xs text-muted-foreground mt-0.5">
                Toggle whether this article should be publicly visible on the blog list.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleToggle('published')}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                formData.published ? 'bg-primary' : 'bg-secondary'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  formData.published ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Scheduled Publication Date */}
          {formData.published && (
            <div className="space-y-2">
              <label className="text-sm font-bold text-foreground">Publication Date (Optional)</label>
              <input
                type="date"
                name="published_at"
                value={formData.published_at || ''}
                onChange={handleChange}
                className="w-full h-11 px-4 rounded-btn border border-border bg-card text-foreground focus:outline-none focus:border-accent text-sm"
              />
              <p className="text-xs text-muted-foreground">
                Set a past date to backdate or leave blank to use the current timestamp when saving.
              </p>
            </div>
          )}

          {/* SEO Section */}
          <div className="border-t border-border pt-6 space-y-4">
            <h3 className="text-base font-display font-bold text-foreground flex items-center gap-2">
              <Globe className="w-4.5 h-4.5 text-muted-foreground/60" />
              Search Engine Optimization (SEO)
            </h3>

            {/* SEO Title */}
            <div className="space-y-2">
              <label className="text-sm font-bold text-foreground">SEO Title</label>
              <input
                type="text"
                name="seo_title"
                value={formData.seo_title}
                onChange={handleChange}
                placeholder="Recommended: 50-60 characters"
                className="w-full h-11 px-4 rounded-btn border border-border bg-card text-foreground focus:outline-none focus:border-accent text-sm"
              />
            </div>

            {/* SEO Description */}
            <div className="space-y-2">
              <label className="text-sm font-bold text-foreground">SEO Meta Description</label>
              <textarea
                name="seo_description"
                value={formData.seo_description}
                onChange={handleChange}
                placeholder="Recommended: 120-160 characters"
                rows={3}
                className="w-full p-4 rounded-btn border border-border bg-card text-foreground focus:outline-none focus:border-accent text-sm"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
