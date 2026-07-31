'use client';

import React, { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Mail, Phone, Building2, Clock, DollarSign, Layers, CheckCircle, Archive, Trash2, MessageSquare, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase/client';
import { ConfirmModal } from '@/components/admin/ConfirmModal';

interface Message {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  service_type: string | null;
  budget: string | null;
  timeline: string | null;
  message: string;
  status: string;
  priority: string | null;
  created_at: string;
}

const statusConfig: Record<string, { label: string; class: string }> = {
  new: { label: 'New', class: 'bg-accent/10 text-accent border-accent/20' },
  read: { label: 'Read', class: 'bg-secondary text-muted-foreground border-border' },
  replied: { label: 'Replied', class: 'bg-green-100 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-900/30' },
  archived: { label: 'Archived', class: 'bg-secondary text-muted-foreground border-border' },
  spam: { label: 'Spam', class: 'bg-destructive/10 text-destructive border-destructive/20' },
};

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function MessageDetailClient({ message: initialMessage }: { message: Message }) {
  const router = useRouter();
  const [message, setMessage] = useState(initialMessage);
  const [isPending, startTransition] = useTransition();
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const updateStatus = async (newStatus: string) => {
    setActionLoading(newStatus);
    const { error } = await supabase
      .from('contact_messages')
      .update({ status: newStatus })
      .eq('id', message.id);

    if (!error) {
      setMessage((prev) => ({ ...prev, status: newStatus }));
    }
    setActionLoading(null);
  };

  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const handleDelete = async () => {
    setActionLoading('delete');
    await supabase.from('contact_messages').delete().eq('id', message.id);
    startTransition(() => {
      router.push('/admin/messages');
      router.refresh();
    });
  };

  const statusInfo = statusConfig[message.status] ?? { label: message.status, class: 'bg-secondary text-muted-foreground border-border' };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/messages"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            Back
          </Link>
        </div>
        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border capitalize ${statusInfo.class}`}>
          {statusInfo.label}
        </span>
      </div>

      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Message from {message.name}</h1>
        <p className="text-muted-foreground text-sm mt-1">{formatDate(message.created_at)}</p>
      </div>

      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        {/* Left — Message content */}
        <div className="space-y-6">
          {/* Main message */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card border border-border rounded-card p-7 shadow-sm"
          >
            <div className="flex items-center gap-2 text-muted-foreground mb-4">
              <MessageSquare className="w-4 h-4" />
              <span className="text-sm font-medium">Message</span>
            </div>
            <p className="text-foreground leading-relaxed whitespace-pre-wrap">{message.message}</p>
          </motion.div>

          {/* Actions */}
          <div className="bg-card border border-border rounded-card p-6 shadow-sm">
            <h2 className="text-sm font-semibold text-foreground mb-4">Update Status</h2>
            <div className="flex flex-wrap gap-2">
              {Object.entries(statusConfig).map(([status, config]) => (
                <button
                  key={status}
                  onClick={() => updateStatus(status)}
                  disabled={message.status === status || actionLoading !== null}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-btn border transition-all disabled:opacity-50 disabled:pointer-events-none ${
                    message.status === status
                      ? config.class + ' cursor-default'
                      : 'bg-secondary text-muted-foreground border-border hover:bg-card hover:text-foreground'
                  }`}
                >
                  {actionLoading === status ? <Loader2 className="w-3 h-3 animate-spin" /> : null}
                  {config.label}
                  {message.status === status && <CheckCircle className="w-3 h-3 ml-0.5" />}
                </button>
              ))}
            </div>

            <div className="mt-5 pt-5 border-t border-border flex flex-wrap gap-3">
              <a
                href={`mailto:${message.email}?subject=Re: Your Design Inquiry&body=Hi ${message.name},%0A%0AThank you for reaching out!%0A%0A`}
                className="inline-flex items-center gap-2 h-9 px-4 bg-primary text-primary-foreground text-sm font-medium rounded-btn hover:bg-primary/90 transition-colors"
                onClick={() => updateStatus('replied')}
              >
                <Mail className="w-3.5 h-3.5" />
                Reply via Email
              </a>

              <button
                onClick={() => updateStatus('archived')}
                disabled={message.status === 'archived' || actionLoading !== null}
                className="inline-flex items-center gap-2 h-9 px-4 border border-border text-muted-foreground text-sm font-medium rounded-btn hover:bg-secondary hover:text-foreground transition-colors disabled:opacity-50 disabled:pointer-events-none"
              >
                <Archive className="w-3.5 h-3.5" />
                Archive
              </button>

              <button
                onClick={() => setShowDeleteModal(true)}
                disabled={actionLoading !== null}
                className="inline-flex items-center gap-2 h-9 px-4 border border-destructive/30 text-destructive text-sm font-medium rounded-btn hover:bg-destructive/10 transition-colors disabled:opacity-50 disabled:pointer-events-none ml-auto"
              >
                {actionLoading === 'delete' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                Delete
              </button>
            </div>
          </div>
        </div>

        {/* Right — Contact details */}
        <div className="space-y-4">
          <div className="bg-card border border-border rounded-card p-6 shadow-sm">
            <h2 className="text-sm font-semibold text-foreground mb-5">Contact Details</h2>
            <div className="space-y-4">
              {[
                { icon: Mail, label: 'Email', value: message.email, href: `mailto:${message.email}` },
                { icon: Phone, label: 'Phone', value: message.phone, href: message.phone ? `tel:${message.phone}` : null },
                { icon: Building2, label: 'Company', value: message.company },
              ].map(({ icon: Icon, label, value, href }) =>
                value ? (
                  <div key={label} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-btn bg-secondary flex items-center justify-center text-muted-foreground flex-shrink-0 mt-0.5">
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">{label}</p>
                      {href ? (
                        <a href={href} className="text-sm font-medium text-foreground hover:text-accent transition-colors">
                          {value}
                        </a>
                      ) : (
                        <p className="text-sm font-medium text-foreground">{value}</p>
                      )}
                    </div>
                  </div>
                ) : null
              )}
            </div>
          </div>

          <div className="bg-card border border-border rounded-card p-6 shadow-sm">
            <h2 className="text-sm font-semibold text-foreground mb-5">Project Details</h2>
            <div className="space-y-4">
              {[
                { icon: Layers, label: 'Service', value: message.service_type },
                { icon: DollarSign, label: 'Budget', value: message.budget },
                { icon: Clock, label: 'Timeline', value: message.timeline },
              ].map(({ icon: Icon, label, value }) =>
                value ? (
                  <div key={label} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-btn bg-secondary flex items-center justify-center text-muted-foreground flex-shrink-0 mt-0.5">
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">{label}</p>
                      <p className="text-sm font-medium text-foreground">{value}</p>
                    </div>
                  </div>
                ) : null
              )}
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={showDeleteModal}
        title="Delete Message"
        description="Are you sure you want to permanently delete this message? This action cannot be undone."
        confirmText="Delete Message"
        isLoading={actionLoading === 'delete'}
        onConfirm={handleDelete}
        onClose={() => setShowDeleteModal(false)}
      />
    </div>
  );
}
