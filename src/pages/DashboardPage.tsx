import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Atom,
  BookOpen,
  Calculator,
  FileText,
  Flame,
  Globe2,
  PlayCircle,
  Target,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CURRICULUM, getLessonById, type SubjectId } from '../data/curriculum';
import { getTodayCompletedCount, loadStudyState } from '../lib/studyProgress';

const SUBJECT_ICONS: Record<SubjectId, React.ComponentType<{ className?: string }>> = {
  mathematics: Calculator,
  english: BookOpen,
  'integrated-science': Atom,
  'social-studies': Globe2,
};

export const DashboardPage: React.FC = () => {
  const { user, profile } = useAuth();

  const studyState = useMemo(
    () => (user ? loadStudyState(user.id) : null),
    [user],
  );
  const todayQuizzes = useMemo(
    () => (user ? getTodayCompletedCount(user.id) : 0),
    [user],
  );

  const firstName =
    profile?.name?.trim().split(' ')[0] ||
    user?.email?.split('@')[0] ||
    'Scholar';

  const dailyTarget = studyState?.dailyGoalTarget ?? 2;
  const goalPct = Math.min(100, Math.round((todayQuizzes / dailyTarget) * 100));
  const streakDays = profile?.streak_days ?? 0;

  const continueTarget = useMemo(() => {
    if (studyState?.lastLesson) {
      const found = getLessonById(
        studyState.lastLesson.subjectId,
        studyState.lastLesson.lessonId,
      );
      if (found) return found;
    }
    const firstSubject = CURRICULUM[0];
    return { subject: firstSubject, lesson: firstSubject.lessons[0] };
  }, [studyState]);

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <section className="rounded-2xl border border-slate-800 bg-[#1E293B] p-5 sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#14B8A6]">
          Bezos Study · Ghana
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
          Akwaaba, {firstName}!
        </h1>
        <p className="mt-1.5 text-sm text-[#94A3B8]">
          Stay consistent today. Read a quick lesson or test yourself with a timed quiz.
        </p>
      </section>

      {/* Daily Goal + Streak */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-slate-800 bg-[#1E293B] p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
              <Target className="h-4 w-4 text-[#14B8A6]" />
              Daily Goal
            </div>
            <span className="text-xs font-bold text-[#14B8A6]">
              {todayQuizzes}/{dailyTarget} quizzes
            </span>
          </div>
          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#0F172A]">
            <div
              className="h-full rounded-full bg-[#14B8A6] transition-all duration-500"
              style={{ width: `${goalPct}%` }}
            />
          </div>
          <p className="mt-2.5 text-xs text-[#94A3B8]">
            {todayQuizzes >= dailyTarget
              ? 'Daily goal reached! Keep the momentum going.'
              : `Complete ${dailyTarget - todayQuizzes} more quiz${
                  dailyTarget - todayQuizzes === 1 ? '' : 'zes'
                } to hit today's target.`}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#1E293B] p-5 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
              <Flame className="h-4 w-4 text-[#F59E0B]" />
              Study Streak
            </div>
            <p className="mt-2 text-3xl font-extrabold text-white">
              {streakDays} <span className="text-base font-semibold text-[#94A3B8]">days</span>
            </p>
            <p className="mt-1 text-xs text-[#94A3B8]">
              Finish a quiz every day to grow your streak
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30">
            <Flame className="h-6 w-6" />
          </div>
        </div>
      </section>

      {/* Continue Studying */}
      <section className="rounded-2xl border border-[#14B8A6]/30 bg-[#1E293B] p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14B8A6]">
              <PlayCircle className="h-4 w-4" />
              Continue Studying
            </span>
            <h2 className="text-lg font-bold text-white">
              {continueTarget.lesson.title}
            </h2>
            <p className="text-xs text-[#94A3B8]">
              {continueTarget.subject.name} · {continueTarget.lesson.topic} ·{' '}
              {continueTarget.lesson.readMinutes} min read
            </p>
          </div>
          <Link
            to={`/subjects/${continueTarget.subject.id}/lesson/${continueTarget.lesson.id}`}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#14B8A6] px-4 py-2.5 text-sm font-bold text-[#0F172A] transition hover:bg-[#0D9488]"
          >
            Open Lesson
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Subjects Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">Your Subjects</h2>
          <Link
            to="/subjects"
            className="text-xs font-semibold text-[#14B8A6] hover:underline"
          >
            Browse all topics
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {CURRICULUM.map((subject) => {
            const Icon = SUBJECT_ICONS[subject.id];
            return (
              <Link
                key={subject.id}
                to={`/subjects?subject=${subject.id}`}
                className="group rounded-2xl border border-slate-800 bg-[#1E293B] p-5 transition hover:border-[#14B8A6]/60"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F172A] border border-slate-700 text-[#14B8A6]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-white group-hover:text-[#14B8A6] transition">
                        {subject.name}
                      </h3>
                      <p className="text-xs text-[#94A3B8]">
                        {subject.lessons.length} lessons · {subject.questions.length} quiz questions
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#94A3B8] group-hover:text-[#14B8A6] transition mt-1" />
                </div>
                <p className="mt-3 text-xs text-[#94A3B8] line-clamp-2">
                  {subject.tagline}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* PDF Vault Shortcut */}
      <section className="rounded-2xl border border-slate-800 bg-[#1E293B] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Your Study PDFs</h3>
            <p className="text-xs text-[#94A3B8]">
              Upload past questions or class notes as PDFs to keep them in your account.
            </p>
          </div>
        </div>
        <Link
          to="/upload"
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-[#0F172A] px-4 py-2.5 text-xs font-semibold text-white hover:border-[#14B8A6] transition"
        >
          Manage PDFs
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </section>
    </div>
  );
};
