'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, TestTube2, CheckCircle, XCircle, Loader2, Mail, Shield } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';

interface SmtpFormData {
  id?: string;
  host: string;
  port: number;
  secure: boolean;
  user_email: string;
  app_password: string;
  from_name: string;
  to_email: string;
  is_active: boolean;
}

const defaultValues: SmtpFormData = {
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  user_email: '',
  app_password: '',
  from_name: 'Portfolio Contact',
  to_email: '',
  is_active: true,
};

export default function SmtpSettingsPage() {
  const [formData, setFormData] = useState<SmtpFormData>(defaultValues);
  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [testStatus, setTestStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [testMessage, setTestMessage] = useState('');

  useEffect(() => {
    const loadSettings = async () => {
      const { data } = await supabase.from('smtp_settings').select('*').eq('is_active', true).single();
      if (data) setFormData(data as SmtpFormData);
    };
    loadSettings();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : (name === 'port' ? parseInt(value) : value),
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    setSaveStatus('idle');
    try {
      if (formData.id) {
        const { error } = await supabase
          .from('smtp_settings')
          .update({ ...formData })
          .eq('id', formData.id);
        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from('smtp_settings')
          .insert({ ...formData })
          .select()
          .single();
        if (error) throw error;
        if (data) setFormData((prev) => ({ ...prev, id: (data as any).id }));
      }
      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch {
      setSaveStatus('error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleTest = async () => {
    setIsTesting(true);
    setTestStatus('idle');
    try {
      const res = await fetch('/api/admin/smtp-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        setTestStatus('success');
        setTestMessage('Connection verified! SMTP is working correctly.');
      } else {
        setTestStatus('error');
        setTestMessage(data.error || 'Connection failed. Check your credentials.');
      }
    } catch {
      setTestStatus('error');
      setTestMessage('Network error. Please try again.');
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground flex items-center gap-2">
          <Mail className="w-5 h-5 text-accent" />
          SMTP Email Settings
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Configure your Gmail SMTP connection to receive contact form notifications.
        </p>
      </div>

      {/* Info banner */}
      <div className="flex items-start gap-3 p-4 bg-accent/10 border border-accent/20 rounded-card text-sm text-accent">
        <Shield className="w-4 h-4 mt-0.5 flex-shrink-0" />
        <div>
          <strong>Security tip:</strong> Use a Gmail App Password, not your main password.{' '}
          <a href="https://support.google.com/accounts/answer/185833" target="_blank" rel="noopener noreferrer"
            className="underline hover:no-underline">
            Learn how to generate one →
          </a>
        </div>
      </div>

      {/* Form */}
      <div className="bg-card border border-border rounded-card p-6 space-y-5">
        <div className="grid sm:grid-cols-2 gap-5">
          <Field label="SMTP Host">
            <input name="host" value={formData.host} onChange={handleChange} className={inputClass} placeholder="smtp.gmail.com" />
          </Field>
          <Field label="Port">
            <input name="port" type="number" value={formData.port} onChange={handleChange} className={inputClass} placeholder="587" />
          </Field>
        </div>

        <Field label="Gmail Address (Sender)">
          <input name="user_email" type="email" value={formData.user_email} onChange={handleChange}
            className={inputClass} placeholder="you@gmail.com" />
        </Field>

        <Field label="App Password">
          <input name="app_password" type="password" value={formData.app_password} onChange={handleChange}
            className={inputClass} placeholder="16-character app password" autoComplete="new-password" />
          <p className="text-xs text-muted-foreground mt-1">
            Generate at: Google Account → Security → 2-Step Verification → App passwords
          </p>
        </Field>

        <Field label="From Name (Display name in email)">
          <input name="from_name" value={formData.from_name} onChange={handleChange}
            className={inputClass} placeholder="Portfolio Contact" />
        </Field>

        <Field label="Notification Recipient (Your inbox email)">
          <input name="to_email" type="email" value={formData.to_email} onChange={handleChange}
            className={inputClass} placeholder="yourpersonal@email.com" />
          <p className="text-xs text-muted-foreground mt-1">New contact form submissions will be sent here.</p>
        </Field>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="secure"
            name="secure"
            checked={formData.secure}
            onChange={handleChange}
            className="w-4 h-4 rounded border-border accent-accent"
          />
          <label htmlFor="secure" className="text-sm text-foreground">
            Use SSL/TLS (port 465). Leave unchecked for STARTTLS (port 587).
          </label>
        </div>
      </div>

      {/* Test result */}
      {testStatus !== 'idle' && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className={`flex items-center gap-2 p-3 rounded-btn text-sm ${
            testStatus === 'success'
              ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400'
              : 'bg-destructive/10 text-destructive'
          }`}
        >
          {testStatus === 'success' ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
          {testMessage}
        </motion.div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-3">
        <motion.button
          onClick={handleSave}
          disabled={isSaving}
          whileTap={{ scale: 0.98 }}
          className="flex items-center gap-2 h-11 px-6 bg-primary text-primary-foreground font-display font-medium rounded-btn hover:bg-primary/90 transition-colors disabled:opacity-60"
        >
          {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {isSaving ? 'Saving…' : 'Save Settings'}
        </motion.button>

        <motion.button
          onClick={handleTest}
          disabled={isTesting || !formData.user_email || !formData.app_password}
          whileTap={{ scale: 0.98 }}
          className="flex items-center gap-2 h-11 px-6 border border-border text-foreground font-display font-medium rounded-btn hover:bg-secondary transition-colors disabled:opacity-60 disabled:pointer-events-none"
        >
          {isTesting ? <Loader2 className="w-4 h-4 animate-spin" /> : <TestTube2 className="w-4 h-4" />}
          {isTesting ? 'Testing…' : 'Test Connection'}
        </motion.button>

        {saveStatus === 'success' && (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-1 text-sm text-green-600 dark:text-green-400"
          >
            <CheckCircle className="w-4 h-4" />
            Saved!
          </motion.span>
        )}
      </div>
    </div>
  );
}

const inputClass = 'w-full h-11 px-3 rounded-btn border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm transition-shadow';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium text-foreground">{label}</label>
      {children}
    </div>
  );
}
