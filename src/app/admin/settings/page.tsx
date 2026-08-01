import type { Metadata } from 'next';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { SettingsForm } from './SettingsForm';

export const metadata: Metadata = { title: 'Site Settings' };
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function SettingsPage() {
  const { data: settingsData } = await supabaseAdmin
    .from('site_settings')
    .select('key, value')
    .in('key', ['global_seo', 'contact_info', 'hero_carousel', 'hero_person_image']);

  const settingsMap = (settingsData || []).reduce((acc: any, row: any) => {
    acc[row.key] = row.value;
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Site Settings</h1>
        <p className="text-muted-foreground text-sm mt-0.5">Manage global platform configurations, SEO defaults, and homepage hero carousel.</p>
      </div>
      
      <SettingsForm 
        initialSeo={settingsMap['global_seo'] || {}} 
        initialContact={settingsMap['contact_info'] || {}} 
        initialCarousel={settingsMap['hero_carousel'] || []}
        initialPersonImage={settingsMap['hero_person_image'] || {}}
      />
    </div>
  );
}
