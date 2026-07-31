import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { revalidatePath } from 'next/cache';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from('site_settings')
      .select('value')
      .eq('key', 'about_page_content')
      .maybeSingle();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ data: data?.value || null });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const payload = await req.json();
    if (!payload) return NextResponse.json({ error: 'Missing content payload' }, { status: 400 });

    const { error } = await supabaseAdmin.from('site_settings').upsert(
      {
        key: 'about_page_content',
        value: payload,
        description: 'About page bio, philosophy, mission/vision, and interest settings.',
      },
      { onConflict: 'key' }
    );

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    revalidatePath('/about');
    revalidatePath('/');

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}
