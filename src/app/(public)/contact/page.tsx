import React from 'react';
import type { Metadata } from 'next';
import { getContactFields, getContactOptions } from '@/lib/content';
import { ContactFormClient } from '@/components/sections/ContactFormClient';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Get in touch to build something great. Contact me for brand identity, packaging, or digital projects.',
};

export default async function ContactPage() {
  const [fields, options] = await Promise.all([
    getContactFields(),
    getContactOptions(),
  ]);

  return <ContactFormClient fields={fields} options={options} />;
}
