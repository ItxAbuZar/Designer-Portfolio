import type { Metadata } from 'next';
import { getPublishedProjects } from '@/lib/content';
import { PortfolioClient } from './PortfolioClient';

export const metadata: Metadata = {
  title: 'Portfolio',
  description: 'Browse professional design case studies including branding, packaging, and UI/UX projects.',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function PortfolioPage() {
  const projects = await getPublishedProjects();
  const categories = ['All', ...Array.from(new Set(projects.map((project) => project.category)))];

  return <PortfolioClient projects={projects} categories={categories} />;
}
