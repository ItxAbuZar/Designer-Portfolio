'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, Loader2, CheckCircle, MapPin, Mail, Clock, Phone } from 'lucide-react';

interface ContactInfoConfig {
  email?: string;
  phone?: string;
  address?: string;
}

interface FieldConfig {
  id: string;
  field_key: string;
  label: string;
  placeholder: string;
  is_required: boolean;
  is_active: boolean;
  sort_order: number;
}

interface OptionConfig {
  id: string;
  option_type: 'service' | 'budget' | 'timeline';
  label: string;
  sort_order: number;
}

interface Props {
  fields: FieldConfig[];
  options: OptionConfig[];
  contactInfo?: ContactInfoConfig;
}

export function ContactFormClient({ fields, options, contactInfo }: Props) {
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<Record<string, string>>({
    name: '',
    email: '',
    phone: '',
    company: '',
    service_type: '',
    budget: '',
    timeline: '',
    message: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to send message.');
      }
      setSubmitted(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Group options by type
  const services = options.filter((o) => o.option_type === 'service');
  const budgets = options.filter((o) => o.option_type === 'budget');
  const timelines = options.filter((o) => o.option_type === 'timeline');

  // Filter and sort active fields
  const activeFields = fields
    .filter((f) => f.is_active)
    .sort((a, b) => a.sort_order - b.sort_order);

  // Helper to render input/select elements dynamically
  const renderField = (field: FieldConfig) => {
    const isRequired = field.is_required;
    const labelText = isRequired ? `${field.label} *` : field.label;
    const key = field.field_key;

    if (key === 'service_type') {
      return (
        <Field key={key} label={labelText} id={key}>
          <select
            id={key}
            name={key}
            required={isRequired}
            value={formData[key] || ''}
            onChange={handleChange}
            className={inputClass}
          >
            <option value="">{field.placeholder || 'Select a service…'}</option>
            {services.map((s) => (
              <option key={s.id} value={s.label}>
                {s.label}
              </option>
            ))}
          </select>
        </Field>
      );
    }

    if (key === 'budget') {
      return (
        <Field key={key} label={labelText} id={key}>
          <select
            id={key}
            name={key}
            required={isRequired}
            value={formData[key] || ''}
            onChange={handleChange}
            className={inputClass}
          >
            <option value="">{field.placeholder || 'Select budget…'}</option>
            {budgets.map((b) => (
              <option key={b.id} value={b.label}>
                {b.label}
              </option>
            ))}
          </select>
        </Field>
      );
    }

    if (key === 'timeline') {
      return (
        <Field key={key} label={labelText} id={key}>
          <select
            id={key}
            name={key}
            required={isRequired}
            value={formData[key] || ''}
            onChange={handleChange}
            className={inputClass}
          >
            <option value="">{field.placeholder || 'Select timeline…'}</option>
            {timelines.map((t) => (
              <option key={t.id} value={t.label}>
                {t.label}
              </option>
            ))}
          </select>
        </Field>
      );
    }

    if (key === 'message') {
      return (
        <Field key={key} label={labelText} id={key}>
          <textarea
            id={key}
            name={key}
            required={isRequired}
            rows={5}
            value={formData[key] || ''}
            onChange={handleChange}
            placeholder={field.placeholder}
            className={`${inputClass} resize-none min-h-[140px]`}
          />
        </Field>
      );
    }

    // Default text/email/tel inputs
    const inputType = key === 'email' ? 'email' : key === 'phone' ? 'tel' : 'text';

    return (
      <Field key={key} label={labelText} id={key}>
        <input
          id={key}
          name={key}
          type={inputType}
          required={isRequired}
          value={formData[key] || ''}
          onChange={handleChange}
          placeholder={field.placeholder}
          className={inputClass}
        />
      </Field>
    );
  };

  if (submitted) {
    return (
      <section className="min-h-[calc(100vh-64px)] flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-md px-6"
        >
          <CheckCircle className="w-16 h-16 text-accent mx-auto mb-6" />
          <h1 className="text-3xl font-display font-bold text-foreground mb-3">Message Sent!</h1>
          <p className="text-muted-foreground">
            Thank you for reaching out. I&apos;ll get back to you within 24–48 hours.
          </p>
        </motion.div>
      </section>
    );
  }

  const phoneDigits = contactInfo?.phone ? contactInfo.phone.replace(/[^0-9]/g, '') : '';
  const emailValue = contactInfo?.email || 'hello@abuzar.design';
  const phoneValue = contactInfo?.phone || '+1 (555) 000-0000';
  const addressValue = contactInfo?.address || 'Available Worldwide';

  return (
    <section className="py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid lg:grid-cols-[1fr_1.5fr] gap-16 items-start">
          {/* Left Info */}
          <div className="lg:sticky lg:top-24">
            <p className="text-accent text-sm font-semibold uppercase tracking-widest mb-3">Get In Touch</p>
            <h1 className="text-4xl sm:text-5xl font-display font-bold text-foreground leading-tight mb-6">
              Let&apos;s Build<br />Something Great
            </h1>
            <p className="text-muted-foreground leading-relaxed mb-10">
              Whether you have a project in mind or just want to explore possibilities — I&apos;m always open to a conversation. Fill out the form and I&apos;ll get back to you promptly.
            </p>

            <div className="space-y-5">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-btn bg-accent/10 flex items-center justify-center text-accent flex-shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Email</p>
                  <a href={`mailto:${emailValue}`} className="text-sm font-medium text-foreground hover:text-accent transition-colors">
                    {emailValue}
                  </a>
                </div>
              </div>

              {phoneValue && (
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-btn bg-accent/10 flex items-center justify-center text-accent flex-shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Phone / WhatsApp</p>
                    <a href={phoneDigits ? `https://wa.me/${phoneDigits}` : `tel:${phoneValue}`} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-foreground hover:text-accent transition-colors">
                      {phoneValue}
                    </a>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-btn bg-accent/10 flex items-center justify-center text-accent flex-shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Location</p>
                  <p className="text-sm font-medium text-foreground">{addressValue}</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-btn bg-accent/10 flex items-center justify-center text-accent flex-shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Response Time</p>
                  <p className="text-sm font-medium text-foreground">Within 24–48 hours</p>
                </div>
              </div>
            </div>
          </div>

          {/* Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="bg-card border border-border rounded-card p-8 shadow-sm"
          >
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Dynamically render active fields */}
              <div className="space-y-5">
                {activeFields.map((field) => renderField(field))}
              </div>

              {error && (
                <p className="text-destructive text-sm bg-destructive/10 border border-destructive/20 rounded-btn px-3 py-2">
                  {error}
                </p>
              )}

              <motion.button
                type="submit"
                disabled={isLoading}
                whileTap={{ scale: 0.98 }}
                className="w-full h-12 bg-primary text-primary-foreground font-display font-medium rounded-btn hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-60 disabled:pointer-events-none"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                {isLoading ? 'Sending…' : 'Send Message'}
              </motion.button>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

const inputClass = 'w-full h-11 px-3 rounded-btn border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm transition-shadow';

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5 w-full">
      <label htmlFor={id} className="text-sm font-medium text-foreground">{label}</label>
      {children}
    </div>
  );
}
