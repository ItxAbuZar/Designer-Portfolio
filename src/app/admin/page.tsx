import type { Metadata } from 'next';
import { supabaseAdmin } from '@/lib/supabase/admin';
import {
  FolderOpen,
  MessageSquare,
  Star,
  Eye,
  TrendingUp,
  ArrowUpRight,
} from 'lucide-react';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Dashboard' };

export const dynamic = 'force-dynamic';
export const revalidate = 0;

async function getDashboardStats() {
  const [
    { count: projectCount },
    { count: messageCount },
    { count: testimonialCount },
    { data: recentMessages },
  ] = await Promise.all([
    supabaseAdmin.from('projects').select('*', { count: 'exact', head: true }),
    supabaseAdmin.from('contact_messages').select('*', { count: 'exact', head: true }).eq('status', 'new'),
    supabaseAdmin.from('testimonials').select('*', { count: 'exact', head: true }),
    supabaseAdmin
      .from('contact_messages')
      .select('id, name, email, service_type, status, created_at')
      .order('created_at', { ascending: false })
      .limit(5),
  ]);

  return {
    projectCount: projectCount ?? 0,
    messageCount: messageCount ?? 0,
    testimonialCount: testimonialCount ?? 0,
    recentMessages: recentMessages ?? [],
  };
}

const statusColors: Record<string, string> = {
  new: 'bg-accent/10 text-accent',
  read: 'bg-muted text-muted-foreground',
  replied: 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400',
  archived: 'bg-secondary text-muted-foreground',
  spam: 'bg-destructive/10 text-destructive',
};

export default async function AdminDashboardPage() {
  const { projectCount, messageCount, testimonialCount, recentMessages } =
    await getDashboardStats();

  const stats = [
    {
      label: 'Total Projects',
      value: projectCount,
      icon: FolderOpen,
      href: '/admin/projects',
      change: '',
    },
    {
      label: 'New Messages',
      value: messageCount,
      icon: MessageSquare,
      href: '/admin/messages',
      change: 'Unread',
    },
    {
      label: 'Testimonials',
      value: testimonialCount,
      icon: Star,
      href: '/admin/testimonials',
      change: '',
    },
    {
      label: 'Portfolio Views',
      value: '—',
      icon: Eye,
      href: '/admin/projects',
      change: 'Analytics',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Welcome back — here&apos;s what&apos;s happening with your portfolio.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {stats.map(({ label, value, icon: Icon, href, change }) => (
          <Link
            key={label}
            href={href}
            className="bg-card border border-border rounded-card p-6 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 group"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{label}</p>
                <p className="text-3xl font-display font-bold text-foreground mt-1">{value}</p>
                {change && (
                  <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" />
                    {change}
                  </p>
                )}
              </div>
              <div className="w-10 h-10 rounded-btn bg-accent/10 flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-accent-foreground transition-colors">
                <Icon className="w-5 h-5" />
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="text-base font-display font-semibold text-foreground mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          {[
            { label: 'New Project', href: '/admin/projects/new' },
            { label: 'New Service', href: '/admin/services/new' },
            { label: 'Add Testimonial', href: '/admin/testimonials/new' },
            { label: 'Upload Resume', href: '/admin/resume' },
            { label: 'SMTP Settings', href: '/admin/smtp' },
          ].map(({ label, href }) => (
            <Link
              key={label}
              href={href}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-secondary text-secondary-foreground text-sm font-medium rounded-btn hover:bg-secondary/80 transition-colors"
            >
              {label}
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          ))}
        </div>
      </div>

      {/* Recent messages */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-display font-semibold text-foreground">Recent Messages</h2>
          <Link href="/admin/messages" className="text-sm text-accent hover:underline">
            View all
          </Link>
        </div>
        <div className="bg-card border border-border rounded-card overflow-hidden">
          {recentMessages.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground text-sm">
              No messages yet. They&apos;ll appear here when visitors submit the contact form.
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-secondary/30">
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Name</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground hidden md:table-cell">Email</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground hidden lg:table-cell">Service</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentMessages.map((msg: any) => (
                  <tr key={msg.id} className="border-b border-border/50 last:border-0 hover:bg-secondary/20 transition-colors">
                    <td className="py-3 px-4 font-medium text-foreground">
                      <Link href={`/admin/messages/${msg.id}`} className="hover:text-accent transition-colors">
                        {msg.name}
                      </Link>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground hidden md:table-cell">{msg.email}</td>
                    <td className="py-3 px-4 text-muted-foreground hidden lg:table-cell">{msg.service_type || '—'}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize ${statusColors[msg.status] ?? ''}`}>
                        {msg.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
