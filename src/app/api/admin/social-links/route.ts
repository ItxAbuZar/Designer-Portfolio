import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

// ---------------------------------------------------------------------------
// Helper: guard against unconfigured Supabase (e.g. during local dev without .env)
// ---------------------------------------------------------------------------
function isSupabaseConfigured(): boolean {
  return !!(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

// ---------------------------------------------------------------------------
// GET /api/admin/social-links
// ---------------------------------------------------------------------------
export async function GET() {
  if (!isSupabaseConfigured()) {
    // Return an empty list so the UI renders without crashing
    return NextResponse.json({ data: [] });
  }

  try {
    const { data, error } = await supabaseAdmin
      .from('social_links')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });

    if (error) throw new Error(error.message);
    return NextResponse.json({ data });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || String(err) },
      { status: 500 },
    );
  }
}

// ---------------------------------------------------------------------------
// POST /api/admin/social-links
// ---------------------------------------------------------------------------
export async function POST(req: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: 'Supabase configuration missing' },
      { status: 500 },
    );
  }

  try {
    const payload = await req.json();
    if (!payload.platform || !payload.url || !payload.placement) {
      return NextResponse.json(
        { error: 'Missing required parameters' },
        { status: 400 },
      );
    }

    const { data, error } = await supabaseAdmin
      .from('social_links')
      .insert(payload)
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ data });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || String(err) },
      { status: 500 },
    );
  }
}

// ---------------------------------------------------------------------------
// PUT /api/admin/social-links
// ---------------------------------------------------------------------------
export async function PUT(req: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: 'Supabase configuration missing' },
      { status: 500 },
    );
  }

  try {
    const { id, payload } = await req.json();
    if (!id || !payload) {
      return NextResponse.json(
        { error: 'Missing id or payload' },
        { status: 400 },
      );
    }

    const { data, error } = await supabaseAdmin
      .from('social_links')
      .update(payload)
      .eq('id', id)
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ data });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || String(err) },
      { status: 500 },
    );
  }
}

// ---------------------------------------------------------------------------
// DELETE /api/admin/social-links
// ---------------------------------------------------------------------------
export async function DELETE(req: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: 'Supabase configuration missing' },
      { status: 500 },
    );
  }

  try {
    const { id } = await req.json();
    if (!id) {
      return NextResponse.json({ error: 'Missing id' }, { status: 400 });
    }

    const { error } = await supabaseAdmin
      .from('social_links')
      .delete()
      .eq('id', id);

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || String(err) },
      { status: 500 },
    );
  }
}
