import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { revalidatePath } from 'next/cache';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const payload = await req.json();
    const { data, error } = await supabaseAdmin.from('services').insert(payload).select().single();
    if (error) return NextResponse.json({ error: (error as any).message || String(error) }, { status: 400 });

    revalidatePath('/services');
    revalidatePath('/');

    return NextResponse.json({ data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const { id, payload } = await req.json();
    if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

    // Special flag to manage FAQs only
    if (payload && (payload as any)._manageFaqs) {
      const faqs = (payload as any).faqs || [];
      const { error: delErr } = await supabaseAdmin.from('service_faqs').delete().eq('service_id', id);
      if (delErr) return NextResponse.json({ error: (delErr as any).message || String(delErr) }, { status: 400 });
      if (faqs.length > 0) {
        const { error: insErr } = await supabaseAdmin.from('service_faqs').insert(faqs);
        if (insErr) return NextResponse.json({ error: (insErr as any).message || String(insErr) }, { status: 400 });
      }

      revalidatePath('/services');
      revalidatePath('/');
      return NextResponse.json({ success: true });
    }

    const { data, error } = await supabaseAdmin.from('services').update(payload).eq('id', id).select().single();
    if (error) return NextResponse.json({ error: (error as any).message || String(error) }, { status: 400 });

    revalidatePath('/services');
    revalidatePath('/');

    return NextResponse.json({ data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { id } = await req.json();
    if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });
    const { error } = await supabaseAdmin.from('services').delete().eq('id', id);
    if (error) return NextResponse.json({ error: (error as any).message || String(error) }, { status: 400 });

    revalidatePath('/services');
    revalidatePath('/');

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}
