import type { Metadata } from 'next';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { FloatingSocials } from '@/components/shared/FloatingSocials';
import { SmoothScrollProvider } from '@/components/shared/SmoothScrollProvider';
import { getSocialLinks } from '@/lib/content';

export const metadata: Metadata = {
  title: {
    template: '%s | Creative Designer Portfolio',
    default: 'Creative Designer Portfolio | Professional Case Studies',
  },
};

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const socialLinks = await getSocialLinks();

  return (
    <SmoothScrollProvider>
      <Header socialLinks={socialLinks} />
      <main className="flex-1 pt-16">{children}</main>
      <FloatingSocials links={socialLinks} />
      <Footer socialLinks={socialLinks} />
    </SmoothScrollProvider>
  );
}
