import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  CheckCircle2,
  Flame,
  GraduationCap,
  Play,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CURRICULUM } from '../data/curriculum';
import { formatRelativeDate } from '../lib/constants';
import { loadStudyState } from '../lib/studyProgress';

export const ProgressPage: React.FC = () => {
  const { user, profile } = useAuth();

  const studyState = useMemo(
    () => (user ? loadStudyState(user.id) : null),
    [user],
  );

  const attempts = studyState?.attempts ?? [];
  const quizzesTaken = attempts.length;
  const averageScore =
    quizzesTaken > 0
      ? Math.round(
          attempts.reduce((sum, a) => sum + a.percentage, 0) / quizzesTaken,
        )
      : 0;
  const streakDays = profile?.streak_days ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
          Your Progress
        </h1>
        <p className="mt-1 text-sm text-[#94A3B8]">
          Track your quizzes taken, average accuracy, daily streak, and subject mastery.
        </p>
      </div>

      {/* Top 3 Stats */}
      <section className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-slate-800 bg-[#1E293B] p-4 sm:p-5">
          <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-[#94A3B8]">
            <CheckCircle2 className="h-4 w-4 text-[#14B8A6]" />
            Quizzes
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-white">
            {quizzesTaken}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#1E293B] p-4 sm:p-5">
          <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-[#94A3B8]">
            <TrendingUp className="h-4 w-4 text-[#14B8A6]" />
            Avg Score
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-white">
            {averageScore}%
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#1E293B] p-4 sm:p-5">
          <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-[#94A3B8]">
            <Flame className="h-4 w-4 text-[#F59E0B]" />
            Streak
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-white">
            {streakDays}d
          </p>
        </div>
      </section>

      {/* Subject Progress */}
      <section className="rounded-2xl border border-slate-800 bg-[#1E293B] p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <GraduationCap className="h-5 w-5 text-[#14B8A6]" />
          <h2 className="text-lg font-bold text-white">Subject Progress</h2>
        </div>

        <div className="space-y-4">
          {CURRICULUM.map((subject) => {
            const completedCount = subject.lessons.filter((l) =>
              studyState?.completedLessons.includes(l.id),
            ).length;
            const lessonPct = Math.round(
              (completedCount / subject.lessons.length) * 100,
            );
            const subjectAttempts = attempts.filter(
              (a) => a.subjectId === subject.id,
            );
            const subjectAvg =
              subjectAttempts.length > 0
                ? Math.round(
                    subjectAttempts.reduce((s, a) => s + a.percentage, 0) /
                      subjectAttempts.length,
                  )
                : null;

            return (
              <div
                key={subject.id}
                className="rounded-xl border border-slate-700/80 bg-[#0F172A] p-4 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-white">{subject.name}</h3>
                    <p className="text-xs text-[#94A3B8]">
                      {completedCount}/{subject.lessons.length} lessons read
                      {subjectAvg !== null ? ` · Avg quiz: ${subjectAvg}%` : ''}
                    </p>
                  </div>
                  <Link
                    to={`/quiz?subject=${subject.id}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#14B8A6]/15 border border-[#14B8A6]/30 px-3 py-1.5 text-xs font-bold text-[#14B8A6] hover:bg-[#14B8A6]/25 transition"
                  >
                    <Play className="h-3 w-3" />
                    Quiz
                  </Link>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-full bg-[#1E293B]">
                  <div
                    className="h-full rounded-full bg-[#14B8A6] transition-all duration-500"
                    style={{ width: `${lessonPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Attempts */}
      <section className="rounded-2xl border border-slate-800 bg-[#1E293B] p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-[#F59E0B]" />
          <h2 className="text-lg font-bold text-white">Recent Quizzes</h2>
        </div>

        {attempts.length === 0 ? (
          <div className="rounded-xl border border-slate-700/70 bg-[#0F172A] p-6 text-center">
            <p className="text-sm text-[#94A3B8]">
              You haven&apos;t completed a quiz yet.
            </p>
            <Link
              to="/quiz"
              className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[#14B8A6] px-4 py-2 text-xs font-bold text-[#0F172A]"
            >
              Take your first quiz
            </Link>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {attempts.slice(0, 10).map((a) => (
              <li
                key={a.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-700/70 bg-[#0F172A] p-3.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-white">{a.title}</p>
                  <p className="text-xs text-[#94A3B8]">
                    {a.correct}/{a.total} correct · {formatRelativeDate(a.completedAt)}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-[#14B8A6]/15 border border-[#14B8A6]/30 px-3 py-1 text-xs font-bold text-[#14B8A6]">
                  {a.percentage}%
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};
