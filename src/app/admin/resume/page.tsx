'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileText, Trash2, CheckCircle, Loader2, Star } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { format } from 'date-fns';
import { useRouter } from 'next/navigation';
import { ConfirmModal } from '@/components/admin/ConfirmModal';

interface Resume {
  id: string;
  file_name: string;
  file_url: string;
  file_size: number | null;
  is_active: boolean;
  version: number;
  created_at: string;
}

export default function ResumePage() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; fileUrl: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();

  const loadResumes = async () => {
    const { data } = await supabase
      .from('resumes')
      .select('*')
      .order('created_at', { ascending: false });
    setResumes((data as Resume[]) ?? []);
  };

  useEffect(() => { loadResumes(); }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      setUploadError('Only PDF files are accepted.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('File size must be under 10MB.');
      return;
    }

    setIsUploading(true);
    setUploadError(null);

    const nextVersion = resumes.length > 0 ? Math.max(...resumes.map((r) => r.version)) + 1 : 1;
    const path = `resume-v${nextVersion}-${Date.now()}.pdf`;

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('bucket', 'resumes');
      formData.append('folder', 'resumes');

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to upload resume.');

      const { error: dbErr } = await supabase.from('resumes').insert({
        file_name: file.name,
        file_url: json.url,
        file_size: file.size,
        is_active: false,
        version: nextVersion,
      });

      if (dbErr) throw dbErr;
      await loadResumes();
    } catch (err: any) {
      setUploadError(err.message || String(err));
    } finally {
      setIsUploading(false);
    }
  };

  const handleSetActive = async (id: string) => {
    // Deactivate all, then activate selected
    await supabase.from('resumes').update({ is_active: false }).neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('resumes').update({ is_active: true }).eq('id', id);
    await loadResumes();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const { id, fileUrl } = deleteTarget;
    setIsDeleting(true);
    try {
      const path = fileUrl.split('/').pop()!;
      await supabase.storage.from('resumes').remove([path]);
      await supabase.from('resumes').delete().eq('id', id);
      await loadResumes();
      router.refresh();
    } finally {
      setIsDeleting(false);
      setDeleteTarget(null);
    }
  };

  const formatSize = (bytes: number | null) => {
    if (!bytes) return '—';
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
  };

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground flex items-center gap-2">
          <FileText className="w-5 h-5 text-accent" />
          Resume Management
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Upload your PDF resume. Visitors will download the active version.
        </p>
      </div>

      {/* Upload area */}
      <div className="bg-card border border-border rounded-card p-6">
        <label className={`flex flex-col items-center justify-center gap-3 py-10 border-2 border-dashed rounded-card cursor-pointer transition-all ${isUploading ? 'border-accent/50 bg-accent/5' : 'border-border hover:border-accent/40 hover:bg-accent/5'}`}>
          {isUploading ? (
            <Loader2 className="w-8 h-8 text-accent animate-spin" />
          ) : (
            <Upload className="w-8 h-8 text-muted-foreground" />
          )}
          <div className="text-center">
            <p className="text-sm font-medium text-foreground">
              {isUploading ? 'Uploading…' : 'Click to upload resume PDF'}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">PDF only — max 10MB</p>
          </div>
          <input type="file" accept=".pdf" onChange={handleUpload} className="hidden" disabled={isUploading} />
        </label>

        {uploadError && (
          <p className="mt-3 text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-btn px-3 py-2">
            {uploadError}
          </p>
        )}
      </div>

      {/* Version history */}
      {resumes.length > 0 && (
        <div>
          <h2 className="text-base font-display font-semibold text-foreground mb-3">Version History</h2>
          <div className="bg-card border border-border rounded-card overflow-hidden">
            <div className="divide-y divide-border">
              {resumes.map((resume) => (
                <motion.div
                  key={resume.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-4 px-5 py-4"
                >
                  <FileText className="w-5 h-5 text-accent flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-medium text-foreground truncate">{resume.file_name}</p>
                      <span className="text-xs text-muted-foreground">v{resume.version}</span>
                      {resume.is_active && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400 text-xs font-medium rounded-full">
                          <CheckCircle className="w-3 h-3" />
                          Active
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {formatSize(resume.file_size)} · Uploaded {format(new Date(resume.created_at), 'MMM d, yyyy')}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    {!resume.is_active && (
                      <button
                        onClick={() => handleSetActive(resume.id)}
                        className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-border rounded-btn hover:bg-secondary transition-colors"
                        title="Set as active"
                      >
                        <Star className="w-3.5 h-3.5" />
                        Set Active
                      </button>
                    )}
                    <a
                      href={resume.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 text-xs font-medium text-accent border border-accent/30 rounded-btn hover:bg-accent/10 transition-colors"
                    >
                      View
                    </a>
                    <button
                      onClick={() => setDeleteTarget({ id: resume.id, fileUrl: resume.file_url })}
                      className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-btn transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Resume Version"
        description="Are you sure you want to delete this resume version? This action is permanent."
        confirmText="Delete Version"
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
