import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  RefreshCw,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

type AuthView = 'login' | 'signup' | 'forgot' | 'confirm-email';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const GoogleIcon: React.FC = () => (
  <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
    />
  </svg>
);

export const LoginPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    user,
    configError,
    isPasswordRecovery,
    signIn,
    signUp,
    signInWithGoogle,
    resendConfirmationEmail,
    sendPasswordReset,
  } = useAuth();

  const initialView = (): AuthView => {
    const mode = searchParams.get('mode');
    if (mode === 'signup') return 'signup';
    if (mode === 'forgot') return 'forgot';
    return 'login';
  };

  const [view, setView] = useState<AuthView>(initialView);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pendingEmail, setPendingEmail] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (isPasswordRecovery) {
      navigate('/reset-password', { replace: true });
      return;
    }
    if (user) {
      navigate('/', { replace: true });
    }
  }, [user, isPasswordRecovery, navigate]);

  const switchView = (next: AuthView) => {
    setView(next);
    setError(null);
    setSuccess(null);
    if (next === 'login' || next === 'signup' || next === 'forgot') {
      setSearchParams(next === 'login' ? {} : { mode: next });
    }
  };

  const validateEmail = (value: string): string | null => {
    if (!value.trim()) return 'Please enter your email address.';
    if (!EMAIL_REGEX.test(value.trim())) return 'Please enter a valid email address.';
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (configError) {
      setError(configError);
      return;
    }

    const emailErr = validateEmail(email);
    if (emailErr) {
      setError(emailErr);
      return;
    }

    if (view === 'login') {
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
      setSubmitting(true);
      try {
        await signIn(email, password);
        navigate('/', { replace: true });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to log in. Please try again.');
      } finally {
        setSubmitting(false);
      }
    } else if (view === 'signup') {
      if (!fullName.trim()) {
        setError('Please enter your full name.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      setSubmitting(true);
      try {
        const { needsEmailConfirmation } = await signUp({
          email,
          password,
          fullName,
        });
        if (needsEmailConfirmation) {
          setPendingEmail(email.trim());
          setView('confirm-email');
          setSuccess(`Confirmation email sent to ${email.trim()}.`);
        } else {
          navigate('/', { replace: true });
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Unable to create account. Please try again.',
        );
      } finally {
        setSubmitting(false);
      }
    } else if (view === 'forgot') {
      setSubmitting(true);
      try {
        await sendPasswordReset(email);
        setSuccess(
          `Password reset link sent to ${email.trim()}. Check your inbox and spam folder.`,
        );
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Unable to send reset email. Please try again.',
        );
      } finally {
        setSubmitting(false);
      }
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setSuccess(null);
    if (configError) {
      setError(configError);
      return;
    }
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed. Please try again.');
      setGoogleLoading(false);
    }
  };

  const handleResendConfirmation = async () => {
    const targetEmail = pendingEmail || email.trim();
    setError(null);
    setSuccess(null);
    if (!targetEmail) {
      setError('No email address found to resend confirmation.');
      return;
    }
    setResending(true);
    try {
      await resendConfirmationEmail(targetEmail);
      setSuccess(`Confirmation email resent to ${targetEmail}.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to resend confirmation email.',
      );
    } finally {
      setResending(false);
    }
  };

  const isBusy = submitting || googleLoading || resending;

  return (
    <div className="min-h-screen bg-[#0F172A] px-4 py-8 sm:py-12 flex flex-col items-center justify-center">
      <div className="w-full max-w-md">
        {/* Logo + Heading */}
        <div className="text-center mb-6">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#14B8A6] text-[#0F172A] shadow-lg shadow-[#14B8A6]/20">
            <BookOpen className="h-7 w-7 stroke-[2.2]" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Welcome back to <span className="text-[#14B8A6]">Bezos Study</span>
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            {view === 'login' && 'Log in to access your PDFs, flashcards, and quizzes.'}
            {view === 'signup' && 'Create an account to save study packs and earn points.'}
            {view === 'forgot' && 'Enter your email and we will send you a reset link.'}
            {view === 'confirm-email' && 'One last step before you start studying.'}
          </p>
        </div>

        {/* Main Card */}
        <div className="rounded-2xl border border-slate-700/80 bg-[#1E293B] p-6 sm:p-8 shadow-2xl">
          {/* Missing Env Vars Error */}
          {configError && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/15 p-3.5 text-sm text-red-200"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
              <span>{configError}</span>
            </div>
          )}

          {/* Tabs: Log In / Create Account */}
          {(view === 'login' || view === 'signup') && (
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#0F172A] p-1 mb-6 border border-slate-700/60">
              <button
                type="button"
                disabled={isBusy}
                onClick={() => switchView('login')}
                className={`rounded-lg py-2.5 text-sm font-semibold transition ${
                  view === 'login'
                    ? 'bg-[#14B8A6] text-[#0F172A] shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Log In
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => switchView('signup')}
                className={`rounded-lg py-2.5 text-sm font-semibold transition ${
                  view === 'signup'
                    ? 'bg-[#14B8A6] text-[#0F172A] shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Create Account
              </button>
            </div>
          )}

          {/* Error Alert */}
          {error && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/15 p-3.5 text-sm text-red-200"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Teal Success Alert */}
          {success && (
            <div
              role="status"
              className="mb-4 flex items-start gap-2.5 rounded-xl border border-[#14B8A6]/40 bg-[#14B8A6]/15 p-3.5 text-sm text-[#5EEAD4]"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#14B8A6] mt-0.5" />
              <span>{success}</span>
            </div>
          )}

          {/* Check Your Email Screen */}
          {view === 'confirm-email' ? (
            <div className="text-center space-y-5 py-2">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30">
                <Mail className="h-7 w-7" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">
                  Check your email to confirm your account
                </h2>
                <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                  We sent a confirmation link to{' '}
                  <span className="font-semibold text-white">{pendingEmail}</span>. Click the
                  link in your inbox to activate your account.
                </p>
              </div>

              <button
                type="button"
                disabled={resending}
                onClick={handleResendConfirmation}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#14B8A6] py-3 px-4 text-sm font-bold text-[#0F172A] shadow-sm transition hover:bg-[#0D9488] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {resending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Resending...
                  </>
                ) : (
                  <>
                    <RefreshCw className="h-4 w-4" />
                    Resend confirmation email
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => switchView('login')}
                className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Log In
              </button>
            </div>
          ) : (
            <>
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {/* Full Name (Create Account only) */}
                {view === 'signup' && (
                  <div>
                    <label
                      htmlFor="fullName"
                      className="block text-xs font-semibold text-slate-300 mb-1.5"
                    >
                      Full name
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                      <input
                        id="fullName"
                        type="text"
                        autoComplete="name"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Alex Rivera"
                        className="w-full rounded-xl border border-slate-600 bg-[#0F172A] pl-10 pr-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#14B8A6] focus:outline-none focus:ring-2 focus:ring-[#14B8A6]/30"
                      />
                    </div>
                  </div>
                )}

                {/* Email */}
                <div>
                  <label
                    htmlFor="email"
                    className="block text-xs font-semibold text-slate-300 mb-1.5"
                  >
                    Email address
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@university.edu"
                      className="w-full rounded-xl border border-slate-600 bg-[#0F172A] pl-10 pr-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#14B8A6] focus:outline-none focus:ring-2 focus:ring-[#14B8A6]/30"
                    />
                  </div>
                </div>

                {/* Password (Log In & Create Account) */}
                {(view === 'login' || view === 'signup') && (
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="password"
                        className="text-xs font-semibold text-slate-300"
                      >
                        Password
                      </label>
                      {view === 'login' && (
                        <button
                          type="button"
                          onClick={() => switchView('forgot')}
                          className="text-xs font-semibold text-[#F59E0B] hover:text-amber-400 transition"
                        >
                          Forgot password?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                      <input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete={view === 'login' ? 'current-password' : 'new-password'}
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="At least 6 characters"
                        className="w-full rounded-xl border border-slate-600 bg-[#0F172A] pl-10 pr-10 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#14B8A6] focus:outline-none focus:ring-2 focus:ring-[#14B8A6]/30"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-2.5 rounded-md p-1 text-slate-400 hover:text-white transition"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* Confirm Password (Create Account only) */}
                {view === 'signup' && (
                  <div>
                    <label
                      htmlFor="confirmPassword"
                      className="block text-xs font-semibold text-slate-300 mb-1.5"
                    >
                      Confirm password
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                      <input
                        id="confirmPassword"
                        type={showConfirmPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        required
                        minLength={6}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter your password"
                        className="w-full rounded-xl border border-slate-600 bg-[#0F172A] pl-10 pr-10 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#14B8A6] focus:outline-none focus:ring-2 focus:ring-[#14B8A6]/30"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        aria-label={
                          showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                        }
                        className="absolute right-3 top-2.5 rounded-md p-1 text-slate-400 hover:text-white transition"
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* Primary Teal Submit Button */}
                <button
                  type="submit"
                  disabled={isBusy}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#14B8A6] py-3 px-4 text-sm font-bold text-[#0F172A] shadow-lg shadow-[#14B8A6]/20 transition hover:bg-[#0D9488] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  {submitting
                    ? view === 'login'
                      ? 'Logging in...'
                      : view === 'signup'
                        ? 'Creating account...'
                        : 'Sending reset link...'
                    : view === 'login'
                      ? 'Log In'
                      : view === 'signup'
                        ? 'Create Account'
                        : 'Send Reset Link'}
                </button>
              </form>

              {/* Divider + Continue with Google */}
              {(view === 'login' || view === 'signup') && (
                <>
                  <div className="my-5 flex items-center gap-3">
                    <div className="h-px flex-1 bg-slate-700" />
                    <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                      or
                    </span>
                    <div className="h-px flex-1 bg-slate-700" />
                  </div>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={handleGoogleSignIn}
                    className="w-full inline-flex items-center justify-center gap-2.5 rounded-xl border border-slate-600 bg-[#0F172A] py-2.5 px-4 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {googleLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin text-slate-300" />
                    ) : (
                      <GoogleIcon />
                    )}
                    {googleLoading ? 'Redirecting to Google...' : 'Continue with Google'}
                  </button>
                </>
              )}

              {/* Back to Log In (Forgot view) */}
              {view === 'forgot' && (
                <button
                  type="button"
                  onClick={() => switchView('login')}
                  className="mt-5 flex w-full items-center justify-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to Log In
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
