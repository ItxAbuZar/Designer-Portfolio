import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { revalidatePath } from 'next/cache';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { gallery, ...projectPayload } = body;

    const { data, error } = await supabaseAdmin.from('projects').insert(projectPayload).select().single();
    if (error) return NextResponse.json({ error: error.message || String(error) }, { status: 400 });

    if (data && gallery && Array.isArray(gallery) && gallery.length > 0) {
      const galleryRows = gallery.map((item: any, index: number) => ({
        project_id: data.id,
        image_url: item.image_url,
        caption: item.caption || null,
        alt_text: item.alt_text || null,
        sort_order: index + 1,
      }));
      await supabaseAdmin.from('project_gallery').insert(galleryRows);
    }

    revalidatePath('/', 'layout');
    revalidatePath('/admin/projects');
    revalidatePath('/portfolio');
    revalidatePath(`/portfolio/${data.slug}`);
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

    const { gallery, ...projectPayload } = payload || {};

    const { data, error } = await supabaseAdmin.from('projects').update(projectPayload).eq('id', id).select().single();
    if (error) return NextResponse.json({ error: error.message || String(error) }, { status: 400 });

    if (gallery !== undefined && Array.isArray(gallery)) {
      await supabaseAdmin.from('project_gallery').delete().eq('project_id', id);
      if (gallery.length > 0) {
        const galleryRows = gallery.map((item: any, index: number) => ({
          project_id: id,
          image_url: item.image_url,
          caption: item.caption || null,
          alt_text: item.alt_text || null,
          sort_order: index + 1,
        }));
        await supabaseAdmin.from('project_gallery').insert(galleryRows);
      }
    }

    revalidatePath('/', 'layout');
    revalidatePath('/admin/projects');
    revalidatePath('/portfolio');
    if (data?.slug) {
      revalidatePath(`/portfolio/${data.slug}`);
    }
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

    revalidatePath('/', 'layout');
    revalidatePath('/admin/projects');
    revalidatePath('/portfolio');
    revalidatePath('/');

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}
