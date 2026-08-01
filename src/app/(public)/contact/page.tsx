import React from 'react';
import type { Metadata } from 'next';
import { getContactFields, getContactOptions, getContactInfo } from '@/lib/content';
import { ContactFormClient } from '@/components/sections/ContactFormClient';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Get in touch to build something great. Contact me for brand identity, packaging, or digital projects.',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function ContactPage() {
  const [fields, options, contactInfo] = await Promise.all([
    getContactFields(),
    getContactOptions(),
    getContactInfo(),
  ]);

  return <ContactFormClient fields={fields} options={options} contactInfo={contactInfo} />;
}
