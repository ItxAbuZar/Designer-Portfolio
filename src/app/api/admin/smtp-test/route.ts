import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';
import { testSmtpConnection } from '@/lib/email/mailer';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { host, port, secure, user_email, app_password, from_name, to_email } = body;

    const result = await testSmtpConnection({ host, port, secure, user_email, app_password, from_name, to_email });

    // Update test status in DB
    await supabaseAdmin
      .from('smtp_settings')
      .update({
        last_tested_at: new Date().toISOString(),
        last_test_status: result.success ? 'success' : 'failed',
      })
      .eq('is_active', true);

    if (result.success) {
      return NextResponse.json({ success: true, message: 'SMTP connection verified successfully.' });
    } else {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }
  } catch (err: any) {
    return NextResponse.json({ error: 'Test failed: ' + err.message }, { status: 500 });
  }
}
