import React, { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  Download,
  FileText,
  Flame,
  GraduationCap,
  HelpCircle,
  Home,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Avatar } from './Avatar';

interface LayoutProps {
  children: React.ReactNode;
}

const BOTTOM_NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/subjects', label: 'Subjects', icon: GraduationCap },
  { to: '/quiz', label: 'Quiz', icon: HelpCircle },
  { to: '/progress', label: 'Progress', icon: BarChart3 },
  { to: '/profile', label: 'Profile', icon: User },
];

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { profile } = useAuth();
  const isAdmin = profile?.role === 'admin';
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallApp = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  return (
    <div className="min-h-screen bg-[#0F172A] text-white flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-slate-800 lg:bg-[#1E293B] lg:sticky lg:top-0 lg:h-screen">
        <div className="flex h-16 items-center gap-2.5 px-6 border-b border-slate-700/70">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#14B8A6] text-[#0F172A] shadow-sm">
              <BookOpen className="h-5 w-5 stroke-[2.2]" />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-white">
              Bezos <span className="text-[#14B8A6]">Study</span>
            </span>
          </Link>
        </div>

        <nav className="flex-1 space-y-1.5 px-3 py-5">
          {BOTTOM_NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-[#14B8A6]/15 text-[#14B8A6] border border-[#14B8A6]/30'
                    : 'text-[#94A3B8] hover:bg-slate-800/80 hover:text-white'
                }`
              }
            >
              <Icon className="h-5 w-5 shrink-0" />
              {label}
            </NavLink>
          ))}

          <div className="pt-4 mt-4 border-t border-slate-700/60 space-y-1.5">
            <NavLink
              to="/upload"
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30'
                    : 'text-[#94A3B8] hover:bg-slate-800/80 hover:text-white'
                }`
              }
            >
              <FileText className="h-5 w-5 shrink-0" />
              My PDFs
            </NavLink>

            {isAdmin && (
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30'
                      : 'text-[#F59E0B] hover:bg-slate-800/80'
                  }`
                }
              >
                <ShieldCheck className="h-5 w-5 shrink-0" />
                Admin Portal
              </NavLink>
            )}
          </div>
        </nav>

        {profile && (
          <div className="border-t border-slate-700/70 p-4">
            <Link
              to="/profile"
              className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-slate-800/70"
            >
              <Avatar avatar={profile.avatar} name={profile.name} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-white">
                  {profile.name || 'Student'}
                </p>
                <p className="truncate text-xs text-[#94A3B8]">
                  {profile.streak_days}d streak · {profile.points.toLocaleString()} pts
                </p>
              </div>
            </Link>
          </div>
        )}
      </aside>

      {/* Main Column */}
      <div className="flex flex-1 flex-col min-w-0 pb-20 lg:pb-0">
        {/* Compact Top Header */}
        <header className="sticky top-0 z-30 flex h-14 sm:h-16 items-center justify-between border-b border-slate-800 bg-[#0F172A]/90 px-4 backdrop-blur lg:px-8">
          <Link to="/" className="flex items-center gap-2 lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#14B8A6] text-[#0F172A]">
              <BookOpen className="h-4 w-4 stroke-[2.2]" />
            </div>
            <span className="font-extrabold text-white tracking-tight">
              Bezos <span className="text-[#14B8A6]">Study</span>
            </span>
          </Link>

          <div className="hidden lg:block text-xs font-medium text-[#94A3B8]">
            University Level 100 Study Hub
          </div>

          <div className="flex items-center gap-2.5">
            {installPrompt && (
              <button
                type="button"
                onClick={() => void handleInstallApp()}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#14B8A6] px-3 py-1.5 text-xs font-bold text-[#0F172A] hover:bg-[#0D9488] transition"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Install App</span>
              </button>
            )}

            {isAdmin && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#F59E0B]/40 bg-[#F59E0B]/15 px-3 py-1.5 text-xs font-bold text-[#F59E0B] hover:bg-[#F59E0B]/25 transition lg:hidden"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Admin</span>
              </Link>
            )}

            <Link
              to="/upload"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-[#1E293B] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-[#14B8A6]/60 hover:text-white transition"
            >
              <FileText className="h-3.5 w-3.5 text-[#14B8A6]" />
              <span>PDFs</span>
            </Link>

            {profile && (
              <div className="flex items-center gap-1.5 rounded-full border border-[#F59E0B]/30 bg-[#F59E0B]/15 px-3 py-1.5 text-xs font-bold text-[#F59E0B]">
                <Flame className="h-3.5 w-3.5" />
                <span>{profile.streak_days}d</span>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-8 max-w-5xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Bottom navigation"
        className="fixed bottom-0 inset-x-0 z-40 border-t border-slate-800 bg-[#1E293B]/95 backdrop-blur lg:hidden"
      >
        <div className="grid grid-cols-5 h-16 max-w-lg mx-auto">
          {BOTTOM_NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition ${
                  isActive ? 'text-[#14B8A6]' : 'text-[#94A3B8] hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`h-5 w-5 transition-transform ${
                      isActive ? 'scale-110' : ''
                    }`}
                  />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
};
