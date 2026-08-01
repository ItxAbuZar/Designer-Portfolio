import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path } = await params;

    if (!path || path.length === 0) {
      return new NextResponse('Media path missing', { status: 400 });
    }

    let bucket = 'project-images';
    let filePath = '';

    if (path.length >= 2) {
      bucket = path[0];
      filePath = path.slice(1).join('/');
    } else {
      filePath = path[0];
    }

    // Download buffer securely using server-side service role client
    const { data, error } = await supabaseAdmin.storage.from(bucket).download(filePath);

    if (error || !data) {
      // Fallback: try getting public URL redirect if download method failed
      const { data: urlData } = supabaseAdmin.storage.from(bucket).getPublicUrl(filePath);
      if (urlData?.publicUrl) {
        return NextResponse.redirect(urlData.publicUrl);
      }
      return new NextResponse('Media not found', { status: 404 });
    }

    const arrayBuffer = await data.arrayBuffer();
    const contentType = data.type || 'image/webp';

    return new NextResponse(arrayBuffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (err: any) {
    console.error('Media proxy route error:', err);
    return new NextResponse('Error fetching media', { status: 500 });
  }
}
