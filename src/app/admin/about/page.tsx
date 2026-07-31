import React from 'react';
import type { Metadata } from 'next';
import { getAboutContent } from '@/lib/content';
import { AboutCMS } from '@/components/admin/AboutCMS';

export const metadata: Metadata = {
  title: 'About Page CMS',
};

export default async function AdminAboutPage() {
  const content = await getAboutContent();
  return <AboutCMS initialContent={content} />;
}
