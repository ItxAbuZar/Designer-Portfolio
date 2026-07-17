'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, Trash2, Archive, MailOpen, Download } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/utils/cn';
import { supabase } from '@/lib/supabase/client';

type MessageStatus = 'new' | 'read' | 'replied' | 'archived' | 'spam';
type MessagePriority = 'low' | 'medium' | 'high';

interface Message {
  id: string;
  name: string;
  email: string;
  service_type: string | null;
  budget: string | null;
  status: MessageStatus;
  priority: MessagePriority;
  created_at: string;
  message: string;
}

const statusConfig: Record<MessageStatus, { label: string; color: string }> = {
  new: { label: 'New', color: 'bg-accent/10 text-accent border border-accent/20' },
  read: { label: 'Read', color: 'bg-muted text-muted-foreground' },
  replied: { label: 'Replied', color: 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400' },
  archived: { label: 'Archived', color: 'bg-secondary text-muted-foreground' },
  spam: { label: 'Spam', color: 'bg-destructive/10 text-destructive' },
};

const priorityConfig: Record<MessagePriority, string> = {
  low: 'text-muted-foreground',
  medium: 'text-yellow-600 dark:text-yellow-400',
  high: 'text-destructive',
};

const STATUS_FILTERS: { label: string; value: string }[] = [
  { label: 'All', value: 'all' },
  { label: 'New', value: 'new' },
  { label: 'Read', value: 'read' },
  { label: 'Replied', value: 'replied' },
  { label: 'Archived', value: 'archived' },
];

export function MessagesClient({ messages: initialMessages }: { messages: Message[] }) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Message | null>(null);

  const filtered = messages.filter((m) => {
    const matchesFilter = filter === 'all' || m.status === filter;
    const matchesSearch =
      search === '' ||
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.email.toLowerCase().includes(search.toLowerCase()) ||
      (m.service_type ?? '').toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const updateStatus = async (id: string, status: MessageStatus) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('contact_messages') as any).update({ status }).eq('id', id);
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
    if (selected?.id === id) setSelected((prev) => prev ? { ...prev, status } : prev);
  };

  const exportCsv = () => {
    const rows = [
      ['Name', 'Email', 'Service', 'Budget', 'Status', 'Priority', 'Date', 'Message'],
      ...filtered.map((m) => [
        m.name, m.email, m.service_type ?? '', m.budget ?? '',
        m.status, m.priority, format(new Date(m.created_at), 'yyyy-MM-dd'), `"${m.message.replace(/"/g, '""')}"`,
      ]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'messages.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Messages</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {messages.filter((m) => m.status === 'new').length} unread of {messages.length} total
          </p>
        </div>
        <button
          onClick={exportCsv}
          className="flex items-center gap-2 h-9 px-4 border border-border text-sm font-medium rounded-btn hover:bg-secondary transition-colors"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      {/* Filters + Search */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or service…"
            className="w-full h-10 pl-9 pr-3 text-sm rounded-btn border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="flex gap-1.5 p-1 bg-secondary rounded-btn">
          {STATUS_FILTERS.map(({ label, value }) => (
            <button
              key={value}
              onClick={() => setFilter(value)}
              className={cn(
                'px-3 py-1.5 text-xs font-medium rounded transition-colors',
                filter === value ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Main content: table + detail panel */}
      <div className="grid lg:grid-cols-[1fr_380px] gap-4 items-start">
        {/* Table */}
        <div className="bg-card border border-border rounded-card overflow-hidden">
          {filtered.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground text-sm">No messages found.</div>
          ) : (
            <div className="divide-y divide-border">
              {filtered.map((msg) => (
                <motion.div
                  key={msg.id}
                  layoutId={msg.id}
                  onClick={() => {
                    setSelected(msg);
                    if (msg.status === 'new') updateStatus(msg.id, 'read');
                  }}
                  className={cn(
                    'px-4 py-3.5 cursor-pointer hover:bg-secondary/40 transition-colors',
                    selected?.id === msg.id && 'bg-secondary/60',
                    msg.status === 'new' && 'border-l-2 border-accent'
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-medium text-foreground truncate">{msg.name}</p>
                        <span className={cn('text-xs px-1.5 py-0.5 rounded-full font-medium', priorityConfig[msg.priority])}>
                          {msg.priority}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{msg.email}</p>
                      <p className="text-xs text-muted-foreground mt-0.5 truncate">{msg.message}</p>
                    </div>
                    <div className="flex-shrink-0 text-right space-y-1">
                      <span className={cn('inline-flex text-xs px-2 py-0.5 rounded-full font-medium', statusConfig[msg.status].color)}>
                        {statusConfig[msg.status].label}
                      </span>
                      <p className="text-xs text-muted-foreground">{format(new Date(msg.created_at), 'MMM d')}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Detail Panel */}
        {selected ? (
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-card border border-border rounded-card p-5 sticky top-6 space-y-4"
          >
            <div className="flex items-start justify-between">
              <div>
                <h2 className="font-display font-semibold text-foreground">{selected.name}</h2>
                <a href={`mailto:${selected.email}`} className="text-sm text-accent hover:underline">{selected.email}</a>
              </div>
              <span className={cn('text-xs px-2 py-1 rounded-full font-medium', statusConfig[selected.status].color)}>
                {statusConfig[selected.status].label}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                ['Service', selected.service_type || '—'],
                ['Budget', selected.budget || '—'],
                ['Received', format(new Date(selected.created_at), 'PPP')],
                ['Priority', selected.priority],
              ].map(([k, v]) => (
                <div key={k} className="bg-secondary/50 p-2 rounded-btn">
                  <p className="text-muted-foreground">{k}</p>
                  <p className="font-medium text-foreground mt-0.5 capitalize">{v}</p>
                </div>
              ))}
            </div>

            <div className="bg-secondary/30 rounded-btn p-3">
              <p className="text-xs text-muted-foreground mb-1.5">Message</p>
              <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">{selected.message}</p>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href={`mailto:${selected.email}?subject=Re: Your portfolio inquiry`}
                onClick={() => updateStatus(selected.id, 'replied')}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-accent text-accent-foreground text-xs font-medium rounded-btn hover:bg-accent/90 transition-colors"
              >
                <MailOpen className="w-3.5 h-3.5" />
                Reply
              </a>
              <button
                onClick={() => updateStatus(selected.id, 'archived')}
                className="flex items-center gap-1.5 px-3 py-1.5 border border-border text-xs font-medium rounded-btn hover:bg-secondary transition-colors"
              >
                <Archive className="w-3.5 h-3.5" />
                Archive
              </button>
              <button
                onClick={() => updateStatus(selected.id, 'spam')}
                className="flex items-center gap-1.5 px-3 py-1.5 border border-border text-xs font-medium text-muted-foreground rounded-btn hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Spam
              </button>
            </div>
          </motion.div>
        ) : (
          <div className="hidden lg:flex items-center justify-center h-48 bg-card border border-border border-dashed rounded-card text-muted-foreground text-sm">
            Select a message to view details
          </div>
        )}
      </div>
    </div>
  );
}
