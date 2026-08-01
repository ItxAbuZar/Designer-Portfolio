import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { MessageDetailClient } from './MessageDetailClient';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const { data } = await supabaseAdmin
    .from('contact_messages')
    .select('name')
    .eq('id', id)
    .maybeSingle();

  return { title: data ? `Message from ${data.name}` : 'Message' };
}

export default async function MessageDetailPage({ params }: Props) {
  const { id } = await params;

  const { data: message } = await supabaseAdmin
    .from('contact_messages')
    .select('id, name, email, phone, company, service_type, budget, timeline, message, status, priority, created_at')
    .eq('id', id)
    .maybeSingle();

  if (!message) notFound();

  // Mark as read if new
  if (message.status === 'new') {
    await supabaseAdmin
      .from('contact_messages')
      .update({ status: 'read' })
      .eq('id', id);
    message.status = 'read';
  }

  return <MessageDetailClient message={message} />;
}
