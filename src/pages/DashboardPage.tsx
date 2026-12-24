import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  FileText,
  Flame,
  ShieldCheck,
  Sparkles,
  Trophy,
  Upload,
} from 'lucide-react';
import { Avatar } from '../components/Avatar';
import { useAuth } from '../context/AuthContext';
import { formatRelativeDate } from '../lib/constants';
import { fetchLeaderboard, listUserPdfs } from '../lib/dataService';
import type { LeaderboardEntry, PdfDocument } from '../types';

export const DashboardPage: React.FC = () => {
  const { user, profile, isDemoMode } = useAuth();
  const [recentPdfs, setRecentPdfs] = useState<PdfDocument[]>([]);
  const [topLeaders, setTopLeaders] = useState<LeaderboardEntry[]>([]);

  useEffect(() => {
    fetchLeaderboard('week')
      .then((rows) => setTopLeaders(rows.slice(0, 5)))
      .catch(() => setTopLeaders([]));

    if (user) {
      listUserPdfs(user.id)
        .then((docs) => setRecentPdfs(docs.slice(0, 4)))
        .catch(() => setRecentPdfs([]));
    } else {
      setRecentPdfs([]);
    }
  }, [user]);

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-600 to-violet-700 p-7 sm:p-10 text-white shadow-card-hover">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white/95 mb-4">
            <Sparkles className="h-3.5 w-3.5" />
            Phase 2 · Accounts, PDF Studio & Leaderboard
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            {profile ? `Welcome back, ${profile.name.split(' ')[0]}!` : 'Study smarter from any PDF.'}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-white/85 leading-relaxed">
            Upload your lecture notes securely, extract text in your browser with pdf.js, and
            instantly practice with summaries, flashcards, and 10-question quizzes.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/upload"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-brand-700 shadow-sm transition hover:bg-brand-50"
            >
              <Upload className="h-4 w-4" />
              Upload PDF
            </Link>
            <Link
              to="/leaderboard"
              className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-white/30 transition hover:bg-white/25"
            >
              <Trophy className="h-4 w-4" />
              View Leaderboard
            </Link>
          </div>
        </div>
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-20 right-10 h-56 w-56 rounded-full bg-violet-400/20 blur-2xl" />
      </section>

      {/* Stats Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Points
            </span>
            <Trophy className="h-5 w-5 text-brand-500" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            {profile ? profile.points.toLocaleString() : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {user ? 'Ranked on the global board' : 'Log in to start earning points'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Daily Streak
            </span>
            <Flame className="h-5 w-5 text-amber-500" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            {profile ? `${profile.streak_days}d` : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500">+20 bonus pts each day you finish a quiz</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              My PDFs
            </span>
            <FileText className="h-5 w-5 text-emerald-500" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            {user ? recentPdfs.length : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500 flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            {isDemoMode ? 'Stored locally (Demo Mode)' : 'Private per user via RLS'}
          </p>
        </div>
      </section>

      {/* Main Split: Recent PDFs + Weekly Leaders */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900">Recent Study Packs</h2>
            <Link
              to="/upload"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              Manage all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {!user ? (
            <div className="rounded-2xl bg-slate-50 p-8 text-center">
              <p className="text-sm font-semibold text-slate-700">
                Sign in to view and study your private PDFs.
              </p>
              <Link
                to="/auth?mode=login"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
              >
                Log in / Sign up
              </Link>
            </div>
          ) : recentPdfs.length === 0 ? (
            <div className="rounded-2xl bg-slate-50 p-8 text-center">
              <p className="text-sm font-semibold text-slate-700">No PDFs uploaded yet.</p>
              <Link
                to="/upload"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
              >
                <Upload className="h-3.5 w-3.5" />
                Upload your first PDF
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentPdfs.map((pdf) => (
                <Link
                  key={pdf.id}
                  to={`/study/${pdf.id}`}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-slate-100 bg-slate-50 p-4 transition hover:border-brand-200 hover:bg-brand-50/40"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand-600 shadow-xs border border-slate-200/60">
                      <BookOpen className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">{pdf.title}</p>
                      <p className="text-xs text-slate-500">
                        {pdf.page_count} pages · {pdf.flashcards_json.length} flashcards ·{' '}
                        {pdf.quiz_json.length} quiz Qs · {formatRelativeDate(pdf.created_at)}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Mini Leaderboard */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900">Top This Week</h2>
            <Link
              to="/leaderboard"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              Full board
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {topLeaders.length === 0 ? (
            <p className="text-sm text-slate-500">No weekly scores recorded yet.</p>
          ) : (
            <ul className="space-y-2.5">
              {topLeaders.map((entry) => {
                const isMe = user?.id === entry.user_id;
                return (
                  <li
                    key={entry.user_id}
                    className={`flex items-center justify-between gap-2 rounded-2xl p-2.5 ${
                      isMe ? 'bg-brand-50 ring-1 ring-brand-200' : 'bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-5 text-center text-xs font-bold text-slate-500">
                        #{entry.rank}
                      </span>
                      <Avatar avatar={entry.avatar} name={entry.name} size="xs" />
                      <span className="truncate text-sm font-semibold text-slate-900">
                        {entry.name}
                      </span>
                    </div>
                    <span className="shrink-0 text-xs font-extrabold text-brand-700">
                      {entry.points.toLocaleString()}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
};
