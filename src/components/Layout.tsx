import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Flame,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Sparkles,
  Trophy,
  Upload,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Avatar } from './Avatar';

interface LayoutProps {
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/subjects', label: 'Subjects', icon: GraduationCap },
  { to: '/quiz', label: 'Quiz', icon: HelpCircle },
  { to: '/upload', label: 'Upload PDF', icon: Upload },
  { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  { to: '/profile', label: 'Profile', icon: User },
];

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user, profile, isDemoMode, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    setMobileOpen(false);
    navigate('/auth?mode=login');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Demo Mode Banner */}
      {isDemoMode && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-center text-xs sm:text-sm text-amber-900">
          <div className="inline-flex items-center justify-center gap-1.5">
            <Sparkles className="h-4 w-4 text-amber-600 shrink-0" />
            <span>
              <strong>Demo Mode:</strong> Supabase keys are not set in{' '}
              <code className="rounded bg-amber-100 px-1.5 py-0.5 text-xs font-mono text-amber-950">
                .env
              </code>
              . Running locally with sample data so you can explore every feature right away.
            </span>
          </div>
        </div>
      )}

      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-slate-200 lg:bg-white">
          <div className="flex h-16 items-center gap-2.5 px-6 border-b border-slate-100">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
                <BookOpen className="h-5 w-5" />
              </div>
              <span className="text-lg font-extrabold tracking-tight text-slate-900">
                Bezos<span className="text-brand-600">Study</span>
              </span>
            </Link>
          </div>

          <nav className="flex-1 space-y-1 px-3 py-5">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="h-5 w-5 shrink-0" />
                {label}
              </NavLink>
            ))}
          </nav>

          {/* Bottom User Card */}
          <div className="border-t border-slate-100 p-4">
            {user && profile ? (
              <div className="space-y-3">
                <Link
                  to="/profile"
                  className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-slate-50"
                >
                  <Avatar avatar={profile.avatar} name={profile.name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {profile.name || 'Student'}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {profile.points.toLocaleString()} pts · {profile.streak_days}d streak
                    </p>
                  </div>
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
                >
                  <LogOut className="h-4 w-4" />
                  Log out
                </button>
              </div>
            ) : (
              <Link
                to="/auth?mode=login"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
              >
                <LogIn className="h-4 w-4" />
                Sign in / Sign up
              </Link>
            )}
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
              onClick={() => setMobileOpen(false)}
            />
            <div className="fixed inset-y-0 left-0 flex w-72 flex-col bg-white shadow-xl">
              <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
                <Link
                  to="/"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
                    <BookOpen className="h-4 w-4" />
                  </div>
                  <span className="text-lg font-extrabold tracking-tight text-slate-900">
                    Bezos<span className="text-brand-600">Study</span>
                  </span>
                </Link>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="flex-1 space-y-1 p-3">
                {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                        isActive
                          ? 'bg-brand-50 text-brand-700'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`
                    }
                  >
                    <Icon className="h-5 w-5" />
                    {label}
                  </NavLink>
                ))}
              </nav>

              <div className="border-t border-slate-100 p-4">
                {user && profile ? (
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Log out
                  </button>
                ) : (
                  <Link
                    to="/auth?mode=login"
                    onClick={() => setMobileOpen(false)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white"
                  >
                    <LogIn className="h-4 w-4" />
                    Sign in / Sign up
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex flex-1 flex-col min-w-0">
          {/* Mobile / Compact Top Bar */}
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur lg:px-8">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileOpen(true)}
                className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <Link to="/" className="flex items-center gap-2 lg:hidden">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
                  <BookOpen className="h-4 w-4" />
                </div>
                <span className="font-extrabold text-slate-900">
                  Bezos<span className="text-brand-600">Study</span>
                </span>
              </Link>
              <div className="hidden lg:flex items-center gap-2 text-xs font-medium text-slate-500">
                <span
                  className={`inline-block h-2 w-2 rounded-full ${
                    isDemoMode ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}
                />
                {isDemoMode ? 'Local Demo Workspace' : 'Connected to Supabase'}
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {user && profile ? (
                <>
                  <div className="hidden sm:flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-semibold text-amber-800">
                    <Flame className="h-3.5 w-3.5 text-amber-500" />
                    {profile.streak_days} day{profile.streak_days === 1 ? '' : 's'}
                  </div>
                  <Link
                    to="/leaderboard"
                    className="flex items-center gap-1.5 rounded-full bg-brand-50 border border-brand-200 px-3 py-1 text-xs font-semibold text-brand-700 hover:bg-brand-100 transition"
                  >
                    <Trophy className="h-3.5 w-3.5" />
                    {profile.points.toLocaleString()} pts
                  </Link>
                  <Link to="/profile" className="hidden sm:block">
                    <Avatar avatar={profile.avatar} name={profile.name} size="xs" />
                  </Link>
                </>
              ) : (
                <Link
                  to="/auth?mode=login"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-700 transition"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  Log in
                </Link>
              )}
            </div>
          </header>

          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8 max-w-6xl w-full mx-auto">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
};
