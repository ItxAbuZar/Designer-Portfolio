'use client';

import React, { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Lock, Mail, Eye, EyeOff, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '/admin';

  const demoEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL || process.env.ADMIN_EMAIL || 'admin@portfolio.dev';
  const demoPassword = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || process.env.ADMIN_PASSWORD || 'Portfolio2026!';
  const allowDemoAuth = process.env.NODE_ENV !== 'production' || process.env.NEXT_PUBLIC_ENABLE_DEMO_AUTH === 'true';

  const [email, setEmail] = useState(demoEmail);
  const [password, setPassword] = useState(allowDemoAuth ? demoPassword : '');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      const isDemoCredentials = allowDemoAuth && email.trim().toLowerCase() === demoEmail.toLowerCase() && password === demoPassword;
      if (isDemoCredentials) {
        document.cookie = `portfolio_admin_session=demo-auth; path=/; max-age=86400; SameSite=Lax`;
        router.push(redirect);
        router.refresh();
        setIsLoading(false);
        return;
      }

      setError(signInError.message || 'Invalid email or password.');
      setIsLoading(false);
      return;
    }

    router.push(redirect);
    router.refresh();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
      className="w-full max-w-md px-6"
    >
      {/* Logo / Brand */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-card bg-primary text-primary-foreground mb-4">
          <Lock className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-display font-bold text-foreground">Admin Access</h1>
        <p className="text-muted-foreground mt-1 text-sm">Sign in to manage your portfolio</p>
      </div>

      {/* Card */}
      <div className="bg-card border border-border rounded-card p-8 shadow-lg">
        <form onSubmit={handleSubmit} className="space-y-5" suppressHydrationWarning>
          {/* Email */}
          <div className="space-y-1.5" suppressHydrationWarning>
            <label htmlFor="email" className="text-sm font-medium text-foreground">
              Email address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                className="w-full h-11 pl-10 pr-3 rounded-btn border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-shadow text-sm"
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5" suppressHydrationWarning>
            <label htmlFor="password" className="text-sm font-medium text-foreground">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-11 pl-10 pr-10 rounded-btn border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-shadow text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Error message */}
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-destructive text-sm bg-destructive/10 border border-destructive/20 rounded-btn px-3 py-2"
            >
              {error}
            </motion.p>
          )}

          {/* Submit */}
          <motion.button
            type="submit"
            disabled={isLoading}
            whileTap={{ scale: 0.98 }}
            className="w-full h-11 bg-primary text-primary-foreground font-display font-medium rounded-btn hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-ring transition-colors flex items-center justify-center gap-2 disabled:opacity-60 disabled:pointer-events-none"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Signing in…
              </>
            ) : (
              'Sign in'
            )}
          </motion.button>
        </form>
      </div>

      <p className="text-center text-xs text-muted-foreground mt-6">
        Protected admin area — unauthorized access is prohibited.
      </p>
      {allowDemoAuth && (
        <p className="text-center text-xs text-muted-foreground/80 mt-3">
          Demo access: {demoEmail} / {demoPassword}
        </p>
      )}
    </motion.div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="w-full max-w-md px-6 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}
