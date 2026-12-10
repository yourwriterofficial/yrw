'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import Button from '@/app/components/ui/Button';
import AuthShell from '@/app/components/AuthShell';

/** Admin-only sign-in. Anyone who signs in without admin rights is signed straight back out. */
export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    if (signInError || !data.user) {
      setError(signInError?.message || 'Could not sign in.');
      setLoading(false);
      return;
    }

    let isAdmin = false;
    try {
      const { data: profile } = await supabase.from('profiles').select('is_admin').eq('id', data.user.id).single();
      isAdmin = profile?.is_admin === true;
    } catch { /* treated as not admin */ }

    if (!isAdmin) {
      await supabase.auth.signOut();
      setError('This area is for the site administrator only.');
      setLoading(false);
      return;
    }
    window.location.href = '/admin';
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) { setError('Enter your email above first, then tap "Forgot password?".'); return; }
    setError('');
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/confirm?next=/update-password`,
    });
    if (resetError) setError(resetError.message);
    else setResetSent(true);
  };

  return (
    <AuthShell title="Admin sign in" subtitle="Restricted to the site administrator.">
      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label htmlFor="login-email" className="block text-sm font-medium mb-1.5">Email</label>
          <input id="login-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input-box w-full" />
        </div>
        <div>
          <div className="flex justify-between items-baseline mb-1.5">
            <label htmlFor="login-password" className="text-sm font-medium">Password</label>
            <button type="button" onClick={handleForgotPassword} className="text-xs text-accent hover:underline">Forgot password?</button>
          </div>
          <div className="relative">
            <input id="login-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="input-box w-full pr-14" />
            <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-secondary hover:text-primary">
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>

        {resetSent && <p className="text-sm text-success">We sent a reset link to {email}. Check your inbox and spam folder.</p>}
        {error && <p className="text-sm text-danger" role="alert">{error}</p>}

        <Button type="submit" size="lg" fullWidth loading={loading} loadingText="Signing in…">Sign in</Button>
      </form>
    </AuthShell>
  );
}
