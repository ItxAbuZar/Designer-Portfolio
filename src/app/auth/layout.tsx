import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sign In | Admin Dashboard',
  description: 'Admin login for portfolio management.',
  robots: { index: false, follow: false },
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      {children}
    </div>
  );
}
