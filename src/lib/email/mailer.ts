import nodemailer from 'nodemailer';
import { supabaseAdmin } from '@/lib/supabase/admin';

interface SmtpSettings {
  host: string;
  port: number;
  secure: boolean;
  user_email: string;
  app_password: string;
  from_name: string;
  to_email: string;
}

async function getSmtpSettings(): Promise<SmtpSettings | null> {
  // 1. Try to load from database first
  const { data, error } = await supabaseAdmin
    .from('smtp_settings')
    .select('*')
    .eq('is_active', true)
    .single();

  if (!error && data) {
    return data as SmtpSettings;
  }

  // 2. Fall back to environment variables
  if (
    process.env.SMTP_HOST &&
    process.env.SMTP_USER &&
    process.env.SMTP_PASS &&
    process.env.SMTP_TO
  ) {
    return {
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      secure: process.env.SMTP_SECURE === 'true' || process.env.SMTP_PORT === '465',
      user_email: process.env.SMTP_USER,
      app_password: process.env.SMTP_PASS,
      from_name: process.env.SMTP_FROM_NAME || 'Portfolio Contact',
      to_email: process.env.SMTP_TO,
    };
  }

  return null;
}

function createTransporter(settings: SmtpSettings) {
  return nodemailer.createTransport({
    host: settings.host,
    port: settings.port,
    secure: settings.secure,
    auth: {
      user: settings.user_email,
      pass: settings.app_password,
    },
  });
}

export async function sendContactNotification(formData: {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  service_type?: string;
  budget?: string;
  timeline?: string;
  message: string;
}) {
  const settings = await getSmtpSettings();
  if (!settings) {
    console.warn('SMTP settings not configured — skipping email notification.');
    return;
  }

  const transporter = createTransporter(settings);

  const html = `
    <div style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background: #f5f5f5;">
      <div style="background: white; border-radius: 12px; padding: 32px; border: 1px solid #e5e5e5;">
        <h2 style="color: #121212; font-size: 22px; margin: 0 0 8px;">📬 New Contact Message</h2>
        <p style="color: #737373; font-size: 14px; margin: 0 0 24px;">Someone submitted your portfolio contact form.</p>
        
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          ${[
            ['Name', formData.name],
            ['Email', formData.email],
            ['Phone', formData.phone || '—'],
            ['Company', formData.company || '—'],
            ['Service Needed', formData.service_type || '—'],
            ['Budget', formData.budget || '—'],
            ['Timeline', formData.timeline || '—'],
          ].map(([label, value]) => `
            <tr>
              <td style="padding: 8px 0; color: #737373; font-weight: 500; width: 130px; vertical-align: top;">${label}</td>
              <td style="padding: 8px 0; color: #121212;">${value}</td>
            </tr>
          `).join('')}
        </table>

        <div style="margin-top: 20px; padding: 16px; background: #f5f5f5; border-radius: 8px;">
          <p style="color: #737373; font-size: 12px; font-weight: 500; margin: 0 0 8px; text-transform: uppercase; letter-spacing: 0.05em;">Message</p>
          <p style="color: #121212; font-size: 14px; margin: 0; white-space: pre-wrap;">${formData.message}</p>
        </div>

        <div style="margin-top: 24px; padding-top: 20px; border-top: 1px solid #e5e5e5;">
          <a href="${process.env.NEXT_PUBLIC_SUPABASE_URL?.replace('.supabase.co', '') || ''}" 
             style="display: inline-block; background: #0055ff; color: white; padding: 10px 20px; border-radius: 8px; text-decoration: none; font-size: 14px; font-weight: 500;">
            View in Dashboard →
          </a>
        </div>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: `"${settings.from_name}" <${settings.user_email}>`,
    to: settings.to_email,
    subject: `New contact from ${formData.name} — ${formData.service_type || 'Portfolio Inquiry'}`,
    html,
    replyTo: formData.email,
  });
}

export async function testSmtpConnection(settings: SmtpSettings): Promise<{ success: boolean; error?: string }> {
  try {
    const transporter = createTransporter(settings);
    await transporter.verify();
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}
