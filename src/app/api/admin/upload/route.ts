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

    const timestamp = Date.now();
    const randomHash = Math.random().toString(36).substring(2, 7);

    let buffer = Buffer.from(await file.arrayBuffer());
    let contentType = file.type || 'image/jpeg';
    let fileExt = (file.name.split('.').pop() || 'jpg').toLowerCase();
    let finalFileName = `${timestamp}_${randomHash}.${fileExt}`;

    // Try compressing images using sharp
    if (contentType.startsWith('image/') && !contentType.includes('svg')) {
      try {
        const compressedBuffer = await sharp(buffer)
          .resize({ width: 1920, height: 1920, fit: 'inside', withoutEnlargement: true })
          .webp({ quality: 82, effort: 4 })
          .toBuffer();

        if (compressedBuffer && compressedBuffer.length > 0) {
          buffer = compressedBuffer;
          contentType = 'image/webp';
          finalFileName = `${timestamp}_${randomHash}.webp`;
        }
      } catch (compressErr) {
        console.warn('Sharp compression skipped/failed in environment:', compressErr);
        // Clean fallback: keep original file buffer, contentType, and fileExt
      }
    }

    const fullPath = `${folder}/${finalFileName}`;

    // Ensure bucket exists and is set to PUBLIC in Supabase
    try {
      await supabaseAdmin.storage.createBucket(bucket, { public: true });
    } catch {
      // Bucket exists
    }

    const { error: uploadError } = await supabaseAdmin.storage
      .from(bucket)
      .upload(fullPath, buffer, {
        contentType,
        upsert: true,
      });

    if (uploadError) {
      console.error('Supabase Storage upload error:', uploadError);
      return NextResponse.json({ error: `Upload failed: ${uploadError.message}` }, { status: 500 });
    }

    // Always generate public CDN URL for the EXACT uploaded path
    const { data: urlData } = supabaseAdmin.storage.from(bucket).getPublicUrl(fullPath);

    if (!urlData || !urlData.publicUrl) {
      return NextResponse.json({ error: 'Failed to generate public URL' }, { status: 500 });
    }

    return NextResponse.json({ url: urlData.publicUrl });
  } catch (err: any) {
    console.error('Upload route fatal error:', err);
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}
