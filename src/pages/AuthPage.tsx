import React, { useState } from 'react';
import { ArrowLeft, KeyRound, Mail, UserCheck } from 'lucide-react';
import { toast } from 'sonner';
import { Button, Card, Input } from '../components/ui/primitives';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';

type AuthMode = 'login' | 'signup' | 'forgot' | 'reset';

export function AuthPage({
  initialMode = 'login',
  onBack,
  onSuccess,
}: {
  initialMode?: 'login' | 'signup';
  onBack: () => void;
  onSuccess: () => void;
}) {
  const { login, signup, loginDemo } = useAuth();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [previewResetCode, setPreviewResetCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      if (mode === 'login') {
        await login(email, password);
        toast.success('Signed in to PrepAI');
        onSuccess();
      } else if (mode === 'signup') {
        await signup(fullName, email, password);
        toast.success('Account created! Let’s personalize your preparation.');
        onSuccess();
      } else if (mode === 'forgot') {
        const res = await apiRequest<{ message: string; previewResetCode?: string }>(
          '/api/auth/forgot-password',
          { method: 'POST', body: { email } }
        );
        if (res.previewResetCode) {
          setPreviewResetCode(res.previewResetCode);
          setResetCode(res.previewResetCode);
        }
        toast.success(res.message);
        setMode('reset');
      } else if (mode === 'reset') {
        const res = await apiRequest<{ message: string }>('/api/auth/reset-password', {
          method: 'POST',
          body: { email, resetCode, newPassword },
        });
        toast.success(res.message);
        setMode('login');
        setPassword('');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Authentication error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await loginDemo();
      toast.success('Signed in to Demo Student account');
      onSuccess();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to start demo session');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center bg-slate-50 dark:bg-[#0B0F1A] px-4 py-10">
      <div className="mx-auto w-full max-w-md">
        <button
          onClick={onBack}
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to PrepAI
        </button>

        <Card className="p-6 sm:p-8">
          <div className="flex items-center gap-2.5 mb-6">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-600 text-sm font-bold text-white">
              P
            </span>
            <div>
              <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                {mode === 'login' && 'Sign in to PrepAI'}
                {mode === 'signup' && 'Create your student account'}
                {mode === 'forgot' && 'Reset your password'}
                {mode === 'reset' && 'Set a new password'}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Prepare Smarter. Practice Better. Get Placed.
              </p>
            </div>
          </div>

          {(mode === 'login' || mode === 'signup') && (
            <div className="mb-6 grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800/70">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
                className={`rounded-md py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  mode === 'login'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-[#111827] dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError(null);
                }}
                className={`rounded-md py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-[#111827] dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Sign Up
              </button>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300"
            >
              {error}
            </div>
          )}

          {previewResetCode && mode === 'reset' && (
            <div className="mb-4 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3.5 py-2.5 text-xs text-cyan-800 dark:text-cyan-300">
              Preview Reset Code: <strong className="font-mono">{previewResetCode}</strong>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Full Name
                </label>
                <Input
                  id="auth-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ananya Verma"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Email Address
              </label>
              <Input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@college.edu"
              />
            </div>

            {(mode === 'login' || mode === 'signup') && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="auth-password"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    Password
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot');
                        setError(null);
                      }}
                      className="text-xs text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <Input
                  id="auth-password"
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                />
              </div>
            )}

            {mode === 'reset' && (
              <>
                <div>
                  <label
                    htmlFor="auth-reset-code"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Reset Code
                  </label>
                  <Input
                    id="auth-reset-code"
                    type="text"
                    required
                    value={resetCode}
                    onChange={(e) => setResetCode(e.target.value)}
                    placeholder="6-character code"
                  />
                </div>
                <div>
                  <label
                    htmlFor="auth-new-password"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    New Password
                  </label>
                  <Input
                    id="auth-new-password"
                    type="password"
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                  />
                </div>
              </>
            )}

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting
                ? 'Please wait...'
                : mode === 'login'
                  ? 'Sign In'
                  : mode === 'signup'
                    ? 'Create Free Account'
                    : mode === 'forgot'
                      ? 'Generate Reset Code'
                      : 'Update Password'}
            </Button>
          </form>

          {(mode === 'forgot' || mode === 'reset') && (
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className="mt-4 w-full text-center text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Return to Sign In
            </button>
          )}

          <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <Button
              variant="outline"
              className="w-full"
              onClick={handleDemoLogin}
              disabled={submitting}
            >
              <UserCheck className="h-4 w-4 text-cyan-500" />
              Continue with Demo Student Account
            </Button>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center leading-relaxed">
              Google OAuth sign-in is disabled until OAuth credentials are configured. Demo account includes clearly labeled sample progress.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
