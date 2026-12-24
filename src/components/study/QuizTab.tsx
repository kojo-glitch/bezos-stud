import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Flame,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { POINTS_RULES } from '../../lib/constants';
import { recordQuizCompletion } from '../../lib/dataService';
import type { PointsBreakdown, QuizQuestion } from '../../types';

interface QuizTabProps {
  pdfId: string | null;
  pdfTitle: string;
  questions: QuizQuestion[];
}

export const QuizTab: React.FC<QuizTabProps> = ({ pdfId, pdfTitle, questions }) => {
  const { user, profile, setProfileState } = useAuth();
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [finished, setFinished] = useState(false);
  const [breakdown, setBreakdown] = useState<PointsBreakdown | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  if (questions.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-card">
        <p className="text-slate-600">Not enough text was extracted to build a quiz.</p>
      </div>
    );
  }

  const question = questions[currentIdx];
  const isAnswered = selectedOption !== null;
  const isCorrect = selectedOption === question.correctIndex;
  const progressPct = Math.round(((currentIdx + (finished ? 1 : 0)) / questions.length) * 100);

  const handleSelect = (idx: number) => {
    if (isAnswered) return;
    setSelectedOption(idx);
  };

  const handleNext = async () => {
    if (selectedOption === null) return;
    const nextAnswers = [...answers, selectedOption];
    setAnswers(nextAnswers);

    if (currentIdx < questions.length - 1) {
      setCurrentIdx((i) => i + 1);
      setSelectedOption(null);
      return;
    }

    // Quiz finished! Calculate score and persist to Supabase / Demo Store
    const correctCount = nextAnswers.reduce(
      (sum, ans, idx) => sum + (ans === questions[idx].correctIndex ? 1 : 0),
      0,
    );

    setFinished(true);
    setSubmitting(true);
    setSaveError(null);

    try {
      if (user && profile) {
        const res = await recordQuizCompletion({
          userId: user.id,
          currentProfile: profile,
          pdfId,
          pdfTitle,
          correctAnswers: correctCount,
          totalQuestions: questions.length,
        });
        setProfileState(res.updatedProfile);
        setBreakdown(res.breakdown);
      } else {
        setBreakdown({
          correctAnswers: correctCount,
          totalQuestions: questions.length,
          pointsFromAnswers: correctCount * POINTS_RULES.CORRECT_ANSWER,
          bonusFinishPoints: POINTS_RULES.FINISH_QUIZ,
          bonusStreakPoints: 0,
          totalPoints:
            correctCount * POINTS_RULES.CORRECT_ANSWER + POINTS_RULES.FINISH_QUIZ,
          newStreakDays: 0,
          streakAwarded: false,
        });
      }
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to save quiz score.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetry = () => {
    setCurrentIdx(0);
    setSelectedOption(null);
    setAnswers([]);
    setFinished(false);
    setBreakdown(null);
    setSaveError(null);
  };

  if (finished) {
    const correctCount = answers.reduce(
      (sum, ans, idx) => sum + (ans === questions[idx].correctIndex ? 1 : 0),
      0,
    );
    const pct = Math.round((correctCount / questions.length) * 100);

    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-card">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <Trophy className="h-8 w-8" />
          </div>
          <h3 className="text-2xl font-extrabold text-slate-900">Quiz Complete!</h3>
          <p className="mt-1 text-sm text-slate-600">
            You answered <strong>{correctCount}</strong> of <strong>{questions.length}</strong>{' '}
            correctly ({pct}%).
          </p>

          {submitting && (
            <p className="mt-4 text-sm font-medium text-brand-600">
              Saving your score to the leaderboard...
            </p>
          )}

          {saveError && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
              {saveError}
            </div>
          )}

          {breakdown && (
            <div className="mt-6 rounded-2xl border border-slate-100 bg-slate-50 p-5 text-left">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                Points Breakdown
              </p>
              <div className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">
                    Correct answers ({breakdown.correctAnswers} × +{POINTS_RULES.CORRECT_ANSWER})
                  </span>
                  <span className="font-bold text-slate-900">
                    +{breakdown.pointsFromAnswers} pts
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600 flex items-center gap-1.5">
                    <Award className="h-4 w-4 text-brand-500" />
                    Finish quiz bonus
                  </span>
                  <span className="font-bold text-slate-900">
                    +{breakdown.bonusFinishPoints} pts
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600 flex items-center gap-1.5">
                    <Flame className="h-4 w-4 text-amber-500" />
                    Daily streak bonus
                    {!breakdown.streakAwarded && (
                      <span className="text-xs text-slate-400">(already claimed today)</span>
                    )}
                  </span>
                  <span
                    className={`font-bold ${
                      breakdown.bonusStreakPoints > 0 ? 'text-amber-600' : 'text-slate-400'
                    }`}
                  >
                    +{breakdown.bonusStreakPoints} pts
                  </span>
                </div>
                <div className="border-t border-slate-200 pt-2.5 flex items-center justify-between text-base">
                  <span className="font-bold text-slate-900">Total earned</span>
                  <span className="font-extrabold text-brand-600">
                    +{breakdown.totalPoints} pts
                  </span>
                </div>
              </div>
              {breakdown.streakAwarded && (
                <p className="mt-3 text-xs font-medium text-amber-700">
                  Daily streak updated to {breakdown.newStreakDays} day
                  {breakdown.newStreakDays === 1 ? '' : 's'}!
                </p>
              )}
            </div>
          )}

          <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={handleRetry}
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" />
              Retake Quiz
            </button>
            <Link
              to="/leaderboard"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
            >
              <Trophy className="h-4 w-4" />
              View Leaderboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {/* Quiz Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-slate-900">
            Question {currentIdx + 1} / {questions.length}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
            <Sparkles className="h-3 w-3 text-brand-500" />
            {question.source === 'gemini' ? 'Gemini AI' : 'Keyword Mode'}
          </span>
        </div>
        <span className="text-xs font-semibold text-brand-600">
          +{POINTS_RULES.CORRECT_ANSWER} pts per correct · +{POINTS_RULES.FINISH_QUIZ} finish bonus
        </span>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full rounded-full bg-brand-600 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Question Card */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-card">
        <p className="text-base sm:text-lg font-bold leading-relaxed text-slate-900">
          {question.question}
        </p>

        <div className="mt-6 space-y-3">
          {question.options.map((opt, idx) => {
            const isSelected = selectedOption === idx;
            const isOptionCorrect = idx === question.correctIndex;

            let classes =
              'border-slate-200 bg-white text-slate-800 hover:border-brand-300 hover:bg-brand-50/40';
            if (isAnswered) {
              if (isOptionCorrect) {
                classes = 'border-emerald-500 bg-emerald-50 text-emerald-900';
              } else if (isSelected && !isOptionCorrect) {
                classes = 'border-rose-400 bg-rose-50 text-rose-900';
              } else {
                classes = 'border-slate-100 bg-slate-50 text-slate-400';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={isAnswered}
                onClick={() => handleSelect(idx)}
                className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-4 text-left text-sm font-medium transition ${classes}`}
              >
                <span className="flex items-center gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-current/20 text-xs font-bold">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  {opt}
                </span>
                {isAnswered && isOptionCorrect && (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                )}
                {isAnswered && isSelected && !isOptionCorrect && (
                  <XCircle className="h-5 w-5 shrink-0 text-rose-500" />
                )}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div
            className={`mt-5 rounded-2xl border p-4 text-sm ${
              isCorrect
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : 'border-amber-200 bg-amber-50 text-amber-900'
            }`}
          >
            <p className="font-bold">
              {isCorrect ? `Correct! +${POINTS_RULES.CORRECT_ANSWER} pts` : 'Not quite!'}
            </p>
            <p className="mt-1 text-xs leading-relaxed opacity-90">{question.explanation}</p>
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            disabled={!isAnswered}
            onClick={handleNext}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {currentIdx === questions.length - 1 ? 'Finish Quiz' : 'Next Question'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
