import type { Metadata } from 'next';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { MessagesClient } from './MessagesClient';

export const metadata: Metadata = { title: 'Messages' };

export default async function MessagesPage() {
  const { data: messages } = await supabaseAdmin
    .from('contact_messages')
    .select('id, name, email, service_type, budget, status, priority, created_at, message')
    .order('created_at', { ascending: false });

  return <MessagesClient messages={messages ?? []} />;
}
