import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { revalidatePath } from 'next/cache';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const payload = await req.json();
    const { data, error } = await supabaseAdmin.from('projects').insert(payload).select().single();
    if (error) return NextResponse.json({ error: error.message || String(error) }, { status: 400 });

    revalidatePath('/admin/projects');
    revalidatePath('/portfolio');
    revalidatePath('/');

    return NextResponse.json({ data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const { id, payload } = await req.json();
    if (!id) return NextResponse.json({ error: 'Missing project id' }, { status: 400 });

    const { data, error } = await supabaseAdmin.from('projects').update(payload).eq('id', id).select().single();
    if (error) return NextResponse.json({ error: error.message || String(error) }, { status: 400 });

    revalidatePath('/admin/projects');
    revalidatePath('/portfolio');
    revalidatePath('/');

    return NextResponse.json({ data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { id } = await req.json();
    if (!id) return NextResponse.json({ error: 'Missing project id' }, { status: 400 });

    const { error } = await supabaseAdmin.from('projects').delete().eq('id', id);
    if (error) return NextResponse.json({ error: error.message || String(error) }, { status: 400 });

    revalidatePath('/admin/projects');
    revalidatePath('/portfolio');
    revalidatePath('/');

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}
