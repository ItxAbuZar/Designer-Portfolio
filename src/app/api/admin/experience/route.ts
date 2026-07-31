import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { revalidatePath } from 'next/cache';

export const dynamic = 'force-dynamic';

// Helper to map type string to database table name
function getTableName(type: string): string | null {
  switch (type) {
    case 'work':
      return 'work_experiences';
    case 'education':
      return 'education_items';
    case 'certification':
      return 'certifications';
    case 'skill':
      return 'skills';
    default:
      return null;
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type');

    if (type) {
      const table = getTableName(type);
      if (!table) return NextResponse.json({ error: 'Invalid type parameter' }, { status: 400 });

      const { data, error } = await supabaseAdmin
        .from(table)
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true });

      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ data });
    }

    // Fetch all grouped together
    const [workRes, eduRes, certRes, skillRes] = await Promise.all([
      supabaseAdmin.from('work_experiences').select('*').order('sort_order', { ascending: true }),
      supabaseAdmin.from('education_items').select('*').order('sort_order', { ascending: true }),
      supabaseAdmin.from('certifications').select('*').order('sort_order', { ascending: true }),
      supabaseAdmin.from('skills').select('*').order('sort_order', { ascending: true }),
    ]);

    return NextResponse.json({
      work: workRes.data || [],
      education: eduRes.data || [],
      certifications: certRes.data || [],
      skills: skillRes.data || [],
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { type, payload } = await req.json();
    if (!type || !payload) return NextResponse.json({ error: 'Missing type or payload' }, { status: 400 });

    const table = getTableName(type);
    if (!table) return NextResponse.json({ error: 'Invalid type parameter' }, { status: 400 });

    const { data, error } = await supabaseAdmin.from(table).insert(payload).select().single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    revalidatePath('/experience');
    revalidatePath('/about');

    return NextResponse.json({ data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const { type, id, payload } = await req.json();
    if (!type || !id || !payload) return NextResponse.json({ error: 'Missing type, id, or payload' }, { status: 400 });

    const table = getTableName(type);
    if (!table) return NextResponse.json({ error: 'Invalid type parameter' }, { status: 400 });

    const { data, error } = await supabaseAdmin.from(table).update(payload).eq('id', id).select().single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    revalidatePath('/experience');
    revalidatePath('/about');

    return NextResponse.json({ data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { type, id } = await req.json();
    if (!type || !id) return NextResponse.json({ error: 'Missing type or id' }, { status: 400 });

    const table = getTableName(type);
    if (!table) return NextResponse.json({ error: 'Invalid type parameter' }, { status: 400 });

    const { error } = await supabaseAdmin.from(table).delete().eq('id', id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    revalidatePath('/experience');
    revalidatePath('/about');

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}
