import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { revalidatePath } from 'next/cache';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const { seo, contact, hero_carousel, hero_person_image } = await req.json();
    if (seo) {
      const { error: seoErr } = await supabaseAdmin.from('site_settings').upsert(
        { key: 'global_seo', value: seo, description: 'Default SEO metadata for the public site.' },
        { onConflict: 'key' }
      );
      if (seoErr) return NextResponse.json({ error: (seoErr as any).message || String(seoErr) }, { status: 400 });
    }
    if (contact) {
      const { error: contactErr } = await supabaseAdmin.from('site_settings').upsert(
        { key: 'contact_info', value: contact, description: 'Public contact details.' },
        { onConflict: 'key' }
      );
      if (contactErr) return NextResponse.json({ error: (contactErr as any).message || String(contactErr) }, { status: 400 });
    }
    if (hero_carousel) {
      const { error: carouselErr } = await supabaseAdmin.from('site_settings').upsert(
        { key: 'hero_carousel', value: hero_carousel, description: 'Hero section slide configurations.' },
        { onConflict: 'key' }
      );
      if (carouselErr) return NextResponse.json({ error: (carouselErr as any).message || String(carouselErr) }, { status: 400 });
    }
    if (hero_person_image) {
      const { error: personErr } = await supabaseAdmin.from('site_settings').upsert(
        { key: 'hero_person_image', value: hero_person_image, description: 'Floated person profile picture settings.' },
        { onConflict: 'key' }
      );
      if (personErr) return NextResponse.json({ error: (personErr as any).message || String(personErr) }, { status: 400 });
    }

    // Invalidate caches in production
    revalidatePath('/', 'layout');
    revalidatePath('/');
    revalidatePath('/about');

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}
