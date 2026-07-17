import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [fieldsRes, optionsRes] = await Promise.all([
      supabaseAdmin.from('contact_fields').select('*').order('sort_order', { ascending: true }),
      supabaseAdmin.from('contact_options').select('*').order('sort_order', { ascending: true }),
    ]);

    if (fieldsRes.error) throw new Error(fieldsRes.error.message);
    if (optionsRes.error) throw new Error(optionsRes.error.message);

    return NextResponse.json({
      fields: fieldsRes.data || [],
      options: optionsRes.data || [],
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { type, payload } = await req.json();
    if (type !== 'option') {
      return NextResponse.json({ error: 'Only option creations are supported' }, { status: 400 });
    }

    const { data, error } = await supabaseAdmin
      .from('contact_options')
      .insert(payload)
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const { type, id, payload } = await req.json();
    if (!type || !id || !payload) {
      return NextResponse.json({ error: 'Missing type, id, or payload' }, { status: 400 });
    }

    const table = type === 'field' ? 'contact_fields' : 'contact_options';
    const { data, error } = await supabaseAdmin
      .from(table)
      .update(payload)
      .eq('id', id)
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { type, id } = await req.json();
    if (type !== 'option' || !id) {
      return NextResponse.json({ error: 'Invalid parameters' }, { status: 400 });
    }

    const { error } = await supabaseAdmin
      .from('contact_options')
      .delete()
      .eq('id', id);

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}
