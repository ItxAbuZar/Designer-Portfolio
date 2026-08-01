import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import sharp from 'sharp';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const bucket = (formData.get('bucket') as string) || 'project-images';
    const folder = (formData.get('folder') as string) || 'uploads';

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    let buffer = Buffer.from(await file.arrayBuffer());
    let contentType = file.type || 'image/jpeg';
    let fileExt = (file.name.split('.').pop() || 'jpg').toLowerCase();
    let path = `${folder}/${Date.now()}_${Math.random().toString(36).substring(2, 7)}.${fileExt}`;

    // Compress images to WebP format to ensure small size (KB) while keeping high quality
    if (contentType.startsWith('image/') && !contentType.includes('svg')) {
      try {
        const compressedBuffer = await sharp(buffer)
          .resize({ width: 1920, height: 1920, fit: 'inside', withoutEnlargement: true })
          .webp({ quality: 82, effort: 4 })
          .toBuffer();

        buffer = compressedBuffer;
        contentType = 'image/webp';
        path = `${folder}/${Date.now()}_${Math.random().toString(36).substring(2, 7)}.webp`;
      } catch (compressErr) {
        console.warn('Image compression fallback:', compressErr);
      }
    }

    let { error } = await supabaseAdmin.storage
      .from(bucket)
      .upload(path, buffer, {
        contentType,
        upsert: true,
      });

    // Auto-create bucket if missing in Supabase
    if (error && (error as any).message?.toLowerCase().includes('not found')) {
      await supabaseAdmin.storage.createBucket(bucket, { public: true });
      const retry = await supabaseAdmin.storage
        .from(bucket)
        .upload(path, buffer, {
          contentType,
          upsert: true,
        });
      error = retry.error;
    }

    if (error) {
      console.warn('Supabase storage upload failed, using compressed base64 Data URL fallback:', error.message);
      const base64 = buffer.toString('base64');
      const dataUrl = `data:${contentType};base64,${base64}`;
      return NextResponse.json({ url: dataUrl });
    }

    const { data: urlData } = supabaseAdmin.storage.from(bucket).getPublicUrl(path);

    if (!urlData || !urlData.publicUrl) {
      const base64 = buffer.toString('base64');
      const dataUrl = `data:${contentType};base64,${base64}`;
      return NextResponse.json({ url: dataUrl });
    }

    return NextResponse.json({ url: urlData.publicUrl });
  } catch (err: any) {
    console.error('Upload route error:', err);
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}
