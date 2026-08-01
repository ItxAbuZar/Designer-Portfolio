import type { Metadata } from 'next';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { cookies } from 'next/headers';
import { ProfileForm } from './ProfileForm';
import { redirect } from 'next/navigation';

export const metadata: Metadata = { title: 'My Profile' };
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function ProfilePage() {
  const { data: { user } } = await supabaseAdmin.auth.getUser();
  const cookieStore = await cookies();
  const demoSession = cookieStore.get('portfolio_admin_session')?.value === 'demo-auth';

  let currentUser = user;
  if (!currentUser && demoSession) {
    currentUser = { id: 'demo-admin', email: process.env.NEXT_PUBLIC_ADMIN_EMAIL || 'admin@portfolio.dev' } as any;
  }

  if (!currentUser) {
    redirect('/auth/login');
  }

  const isUuid = (val: string) =>
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);

  let profileId = currentUser.id;
  if (!isUuid(profileId)) {
    const { data: firstProfile } = await supabaseAdmin
      .from('user_profiles')
      .select('id')
      .limit(1)
      .maybeSingle();

    if (firstProfile) {
      profileId = firstProfile.id;
    } else {
      profileId = '00000000-0000-0000-0000-000000000000';
    }
  }

  const { data: profile } = await supabaseAdmin
    .from('user_profiles')
    .select('*')
    .eq('id', profileId)
    .maybeSingle();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">My Profile</h1>
        <p className="text-muted-foreground text-sm mt-0.5">Manage your personal information and social links.</p>
      </div>
      
      <ProfileForm initial={profile || {}} userId={profileId} />
    </div>
  );
}
