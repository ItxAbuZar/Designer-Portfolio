import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Use environment variables for Supabase configuration. During local dev they may be undefined; fallback to placeholder to avoid synchronous createClient crash.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder-service-role';

/**
 * Server-side Supabase client (uses service role key, bypasses RLS).
 * NEVER expose this to the browser. Only use in Server Actions / Route Handlers.
 * Using untyped client to avoid circular never inference from Database generics.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const supabaseAdmin: SupabaseClient<any> = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});
