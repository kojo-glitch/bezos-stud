import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  Flame,
  Loader2,
  Medal,
  Trophy,
  UserPlus,
} from 'lucide-react';
import { Avatar } from '../components/Avatar';
import { useAuth } from '../context/AuthContext';
import { POINTS_RULES } from '../lib/constants';
import { fetchLeaderboard } from '../lib/dataService';
import type { LeaderboardEntry, LeaderboardPeriod } from '../types';

export const LeaderboardPage: React.FC = () => {
  const { user } = useAuth();
  const [period, setPeriod] = useState<LeaderboardPeriod>('week');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetchLeaderboard(period)
      .then(setEntries)
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Failed to load leaderboard.');
      })
      .finally(() => setLoading(false));
  }, [period]);

  const myEntry = user ? entries.find((e) => e.user_id === user.id) ?? null : null;
  const topThree = entries.slice(0, 3);

  const renderMedal = (rank: number) => {
    if (rank === 1) return <Medal className="h-5 w-5 text-amber-500" />;
    if (rank === 2) return <Medal className="h-5 w-5 text-slate-400" />;
    if (rank === 3) return <Medal className="h-5 w-5 text-amber-700" />;
    return <span className="text-sm font-bold text-slate-500">#{rank}</span>;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Leaderboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Earn points from quizzes and keep your daily study streak alive.
          </p>
        </div>

        {/* Period Tabs */}
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-xs self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setPeriod('week')}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
              period === 'week'
                ? 'bg-brand-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            This Week
          </button>
          <button
            type="button"
            onClick={() => setPeriod('all')}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
              period === 'all'
                ? 'bg-brand-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Time
          </button>
        </div>
      </div>

      {/* Points System Legend */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-extrabold text-slate-900">
              +{POINTS_RULES.CORRECT_ANSWER} pts
            </p>
            <p className="text-xs text-slate-500">Each correct answer</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
            <Award className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-extrabold text-slate-900">
              +{POINTS_RULES.FINISH_QUIZ} pts
            </p>
            <p className="text-xs text-slate-500">Finish a quiz</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Flame className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-extrabold text-slate-900">
              +{POINTS_RULES.DAILY_STREAK} pts
            </p>
            <p className="text-xs text-slate-500">Daily study streak</p>
          </div>
        </div>
      </div>

      {/* Logged-out notice */}
      {!user && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-brand-200 bg-brand-50 p-4">
          <div className="flex items-center gap-3 text-sm text-brand-900">
            <Trophy className="h-5 w-5 shrink-0 text-brand-600" />
            <span>
              <strong>Only logged-in users appear on the leaderboard.</strong> Sign in to save
              your quiz points and claim your rank.
            </span>
          </div>
          <Link
            to="/login?mode=signup"
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
          >
            <UserPlus className="h-3.5 w-3.5" />
            Join leaderboard
          </Link>
        </div>
      )}

      {/* My Position Highlight Card */}
      {myEntry && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-brand-500 bg-brand-50/70 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-sm font-extrabold text-white">
              #{myEntry.rank}
            </span>
            <Avatar avatar={myEntry.avatar} name={myEntry.name} size="sm" />
            <div>
              <p className="text-sm font-bold text-slate-900">
                Your position · {myEntry.name}
              </p>
              <p className="text-xs text-slate-600">
                {myEntry.school || 'Independent Learner'} · {myEntry.streak_days}d streak
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-lg font-extrabold text-brand-700">
              {myEntry.points.toLocaleString()} pts
            </p>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-brand-600">
              {period === 'week' ? 'This Week' : 'All Time'}
            </p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-14 text-center text-slate-500">
          <Loader2 className="mx-auto mb-2 h-6 w-6 animate-spin text-brand-600" />
          <p className="text-sm">Loading rankings...</p>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
          {error}
        </div>
      ) : entries.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-14 text-center shadow-card">
          <Trophy className="mx-auto mb-3 h-10 w-10 text-slate-300" />
          <p className="text-sm font-semibold text-slate-700">No scores yet for this period</p>
          <p className="mt-1 text-xs text-slate-500">
            Finish a PDF quiz to claim the #1 spot on the board!
          </p>
        </div>
      ) : (
        <>
          {/* Top 3 Podium */}
          {topThree.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {topThree.map((entry) => {
                const isMe = user?.id === entry.user_id;
                const badgeBg =
                  entry.rank === 1
                    ? 'border-amber-300 bg-gradient-to-b from-amber-50 to-white'
                    : entry.rank === 2
                      ? 'border-slate-300 bg-gradient-to-b from-slate-100 to-white'
                      : 'border-orange-200 bg-gradient-to-b from-orange-50 to-white';
                return (
                  <div
                    key={entry.user_id}
                    className={`flex flex-col items-center rounded-3xl border p-6 text-center shadow-card ${badgeBg} ${
                      isMe ? 'ring-2 ring-brand-500' : ''
                    }`}
                  >
                    <div className="mb-2">{renderMedal(entry.rank)}</div>
                    <Avatar avatar={entry.avatar} name={entry.name} size="lg" />
                    <p className="mt-3 text-base font-bold text-slate-900">
                      {entry.name}
                      {isMe && (
                        <span className="ml-1.5 rounded-full bg-brand-600 px-2 py-0.5 text-[10px] font-bold text-white">
                          YOU
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-slate-500 truncate max-w-full">
                      {entry.school || 'Independent Learner'}
                    </p>
                    <p className="mt-3 text-xl font-extrabold text-brand-700">
                      {entry.points.toLocaleString()} pts
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {/* Full Rankings Table */}
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-100 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5 w-20">Rank</th>
                    <th className="px-5 py-3.5">Student</th>
                    <th className="px-5 py-3.5 hidden sm:table-cell">School</th>
                    <th className="px-5 py-3.5 hidden md:table-cell text-center">Streak</th>
                    <th className="px-5 py-3.5 text-right">Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {entries.map((entry) => {
                    const isMe = user?.id === entry.user_id;
                    return (
                      <tr
                        key={entry.user_id}
                        className={`transition ${
                          isMe
                            ? 'bg-brand-50/80 font-medium'
                            : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center justify-center w-8 h-8">
                            {renderMedal(entry.rank)}
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <Avatar avatar={entry.avatar} name={entry.name} size="sm" />
                            <div className="min-w-0">
                              <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                                <span className="truncate">{entry.name}</span>
                                {isMe && (
                                  <span className="rounded-full bg-brand-600 px-2 py-0.5 text-[10px] font-bold text-white">
                                    YOU
                                  </span>
                                )}
                              </p>
                              <p className="text-xs text-slate-500 sm:hidden truncate">
                                {entry.school || 'Independent Learner'}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4 hidden sm:table-cell text-slate-600">
                          {entry.school || 'Independent Learner'}
                        </td>
                        <td className="px-5 py-4 hidden md:table-cell text-center">
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                            <Flame className="h-3.5 w-3.5 text-amber-500" />
                            {entry.streak_days}d
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right font-extrabold text-slate-900">
                          {entry.points.toLocaleString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
