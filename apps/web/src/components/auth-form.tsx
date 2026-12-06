'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail,
  Lock,
  User,
  ArrowRight,
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
} from 'lucide-react';
import { Button, Input } from '@executive-match/ui';

const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setBusy(true);

    const form = new FormData(event.currentTarget);
    const email = String(form.get('email') || '').trim();
    const password = String(form.get('password') || '');

    try {
      if (mode === 'register') {
        const registered = await fetch(`${apiUrl}/auth/register`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            email,
            password,
            displayName: String(form.get('displayName') || '').trim(),
          }),
        });

        if (!registered.ok) {
          const errBody = await registered.json().catch(() => ({}));
          throw new Error(
            errBody.message ||
              (registered.status === 409
                ? 'This email is already registered.'
                : 'Please check your details and try again.'),
          );
        }
      }

      const response = await fetch(`${apiUrl}/auth/login`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        throw new Error('Could not sign in with those credentials.');
      }

      router.push('/candidate');
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="w-full">
      <form className="auth-form space-y-4" onSubmit={submit}>
        {mode === 'register' && (
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#432f35] flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-[#6d1b30]" />
              <span>Full Name</span>
            </label>
            <Input
              name="displayName"
              placeholder="e.g. Alex Rivera"
              autoComplete="name"
              required
              maxLength={120}
              className="w-full"
            />
          </div>
        )}

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[#432f35] flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5 text-[#6d1b30]" />
            <span>Email Address</span>
          </label>
          <Input
            name="email"
            type="email"
            placeholder="name@company.com"
            autoComplete="email"
            required
            maxLength={320}
            className="w-full"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label className="text-xs font-semibold text-[#432f35] flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-[#6d1b30]" />
              <span>Password</span>
            </label>
            {mode === 'login' && (
              <Link
                href="/reset-password"
                className="text-[11px] font-semibold text-[#6d1b30] hover:text-[#4a0f1f] hover:underline transition-colors"
              >
                Forgot password?
              </Link>
            )}
          </div>
          <div className="relative">
            <Input
              name="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••••••"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              required
              minLength={mode === 'register' ? 12 : 1}
              className="w-full pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8d767d] hover:text-[#1b1114] p-1 transition-transform active:scale-90 cursor-pointer"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {mode === 'register' && (
            <p className="text-[11px] text-[#665157] font-mono">
              Must be at least 12 characters.
            </p>
          )}
        </div>

        <AnimatePresence>
          {error && (
            <motion.div
              role="alert"
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
              className="p-3 rounded-xl bg-[#fbeeee] border border-[#e9c4c6] text-[#8b1e24] text-xs flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 text-[#9e2a2b] shrink-0 mt-0.5" />
              <span className="min-w-0 break-words">{error}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <Button
          disabled={busy}
          type="submit"
          className="w-full flex items-center justify-center gap-2 font-semibold bg-[#6d1b30] hover:bg-[#4a0f1f] text-[#faf7f2] rounded-xl py-3 transition-all duration-150 active:scale-[0.975] shadow-sm cursor-pointer"
        >
          {busy ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Authenticating…</span>
            </>
          ) : (
            <>
              <span>{mode === 'login' ? 'Sign in to workspace' : 'Create account'}</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </Button>
      </form>

      <div className="mt-6 pt-4 border-t border-[#efe7e4] text-center text-xs text-[#665157]">
        {mode === 'login' ? (
          <div>
            <span>Don&apos;t have an account yet? </span>
            <Link href="/register" className="font-semibold text-[#6d1b30] hover:text-[#4a0f1f] underline">
              Create an account
            </Link>
          </div>
        ) : (
          <div>
            <span>Already have an account? </span>
            <Link href="/login" className="font-semibold text-[#6d1b30] hover:text-[#4a0f1f] underline">
              Sign in
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
