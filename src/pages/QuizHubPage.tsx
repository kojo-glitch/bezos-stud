import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Atom,
  BookOpen,
  Calculator,
  CheckCircle2,
  Clock,
  Globe2,
  Play,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  CURRICULUM,
  getSubjectById,
  type SubjectId,
  type SubjectQuestion,
} from '../data/curriculum';
import { recordQuizCompletion } from '../lib/dataService';
import { recordLocalQuizAttempt } from '../lib/studyProgress';

const SUBJECT_ICONS: Record<SubjectId, React.ComponentType<{ className?: string }>> = {
  mathematics: Calculator,
  english: BookOpen,
  'integrated-science': Atom,
  'social-studies': Globe2,
};

const QUIZ_DURATION_SECONDS = 300; // 5 minutes per 10-question quiz

interface AnsweredRecord {
  question: SubjectQuestion;
  selectedIndex: number;
  isCorrect: boolean;
}

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export const QuizHubPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, profile, setProfileState } = useAuth();
  const subjectParam = searchParams.get('subject') as SubjectId | null;

  const activeSubject = subjectParam ? getSubjectById(subjectParam) : undefined;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answers, setAnswers] = useState<AnsweredRecord[]>([]);
  const [secondsLeft, setSecondsLeft] = useState(QUIZ_DURATION_SECONDS);
  const [finished, setFinished] = useState(false);

  const resetQuizState = useCallback(() => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setAnswers([]);
    setSecondsLeft(QUIZ_DURATION_SECONDS);
    setFinished(false);
  }, []);

  useEffect(() => {
    resetQuizState();
  }, [subjectParam, resetQuizState]);

  const finishQuiz = useCallback(
    (finalAnswers: AnsweredRecord[]) => {
      if (!activeSubject) return;
      setFinished(true);
      const correctCount = finalAnswers.filter((a) => a.isCorrect).length;
      const total = activeSubject.questions.length;
      const pct = total > 0 ? Math.round((correctCount / total) * 100) : 0;

      if (user) {
        recordLocalQuizAttempt(user.id, {
          subjectId: activeSubject.id,
          title: `${activeSubject.name} Quiz`,
          correct: correctCount,
          total,
          percentage: pct,
        });

        if (profile) {
          recordQuizCompletion({
            userId: user.id,
            currentProfile: profile,
            pdfId: null,
            pdfTitle: `${activeSubject.name} Quiz`,
            correctAnswers: correctCount,
            totalQuestions: total,
          })
            .then(({ updatedProfile }) => {
              setProfileState(updatedProfile);
            })
            .catch(() => {
              // Local progress is already saved; Supabase sync may fail if schema isn't applied yet.
            });
        }
      }
    },
    [activeSubject, user, profile, setProfileState],
  );

  useEffect(() => {
    if (!activeSubject || finished) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          finishQuiz(answers);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeSubject, finished, answers, finishQuiz]);

  // Subject Picker View
  if (!activeSubject) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Quiz Arena
          </h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Choose a subject to start a timed 10-question practice quiz with instant explanations.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {CURRICULUM.map((subject) => {
            const Icon = SUBJECT_ICONS[subject.id];
            return (
              <button
                key={subject.id}
                type="button"
                onClick={() => setSearchParams({ subject: subject.id })}
                className="group text-left rounded-2xl border border-slate-800 bg-[#1E293B] p-5 transition hover:border-[#14B8A6]/70"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F172A] border border-slate-700 text-[#14B8A6]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-[#14B8A6]/15 border border-[#14B8A6]/30 px-3 py-1 text-xs font-bold text-[#14B8A6]">
                    {subject.questions.length} Qs
                  </span>
                </div>
                <h2 className="mt-4 text-lg font-bold text-white group-hover:text-[#14B8A6] transition">
                  {subject.name}
                </h2>
                <p className="mt-1 text-xs text-[#94A3B8]">{subject.tagline}</p>
                <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#14B8A6]">
                  <Play className="h-3.5 w-3.5" />
                  Start Quiz
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const questions = activeSubject.questions;
  const totalQuestions = questions.length;

  // Results View
  if (finished) {
    const correctCount = answers.filter((a) => a.isCorrect).length;
    const percentage =
      totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
    const wrongAnswers = answers.filter((a) => !a.isCorrect);

    return (
      <div className="space-y-6 max-w-2xl mx-auto">
        <div className="rounded-2xl border border-slate-800 bg-[#1E293B] p-6 sm:p-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#14B8A6]/15 text-[#14B8A6] border border-[#14B8A6]/30">
            <Trophy className="h-8 w-8" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#14B8A6]">
            {activeSubject.name} · Quiz Complete
          </p>
          <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold text-white">
            {percentage}%
          </h1>
          <p className="mt-1.5 text-sm text-[#94A3B8]">
            You scored <span className="font-bold text-white">{correctCount}</span> out of{' '}
            <span className="font-bold text-white">{totalQuestions}</span> questions
          </p>

          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <button
              type="button"
              onClick={resetQuizState}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#14B8A6] px-5 py-3 text-sm font-bold text-[#0F172A] hover:bg-[#0D9488] transition"
            >
              <RotateCcw className="h-4 w-4" />
              Retry Quiz
            </button>
            <button
              type="button"
              onClick={() => setSearchParams({})}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-[#0F172A] px-5 py-3 text-sm font-semibold text-white hover:border-[#14B8A6] transition"
            >
              Choose Another Subject
            </button>
          </div>
        </div>

        {/* Wrong Answers Review */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">
            {wrongAnswers.length === 0
              ? 'Perfect Score! Zero Wrong Answers'
              : `Review Wrong Answers (${wrongAnswers.length})`}
          </h2>

          {wrongAnswers.length === 0 ? (
            <div className="rounded-2xl border border-[#14B8A6]/30 bg-[#14B8A6]/10 p-5 text-sm text-[#5EEAD4]">
              You answered every question correctly. Great mastery of {activeSubject.name}!
            </div>
          ) : (
            <div className="space-y-3">
              {wrongAnswers.map((item) => (
                <div
                  key={item.question.id}
                  className="rounded-2xl border border-slate-800 bg-[#1E293B] p-5 space-y-2.5"
                >
                  <p className="text-xs font-semibold text-[#F59E0B]">
                    {item.question.topic}
                  </p>
                  <p className="text-sm font-bold text-white">{item.question.question}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-2.5 text-red-200">
                      <span className="font-semibold">Your answer: </span>
                      {item.question.options[item.selectedIndex]}
                    </div>
                    <div className="rounded-xl border border-[#14B8A6]/30 bg-[#14B8A6]/10 p-2.5 text-[#5EEAD4]">
                      <span className="font-semibold">Correct answer: </span>
                      {item.question.options[item.question.correctIndex]}
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed text-[#94A3B8]">
                    {item.question.explanation}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="text-center">
          <Link
            to="/progress"
            className="text-xs font-semibold text-[#14B8A6] hover:underline"
          >
            View overall progress →
          </Link>
        </div>
      </div>
    );
  }

  // Active Question View
  const currentQuestion = questions[currentIndex];
  const hasAnswered = selectedOption !== null;
  const isCorrect =
    hasAnswered && selectedOption === currentQuestion.correctIndex;
  const progressPct = Math.round(((currentIndex + 1) / totalQuestions) * 100);

  const handleSelectOption = (optionIndex: number) => {
    if (hasAnswered) return;
    setSelectedOption(optionIndex);
    setAnswers((prev) => [
      ...prev,
      {
        question: currentQuestion,
        selectedIndex: optionIndex,
        isCorrect: optionIndex === currentQuestion.correctIndex,
      },
    ]);
  };

  const handleNext = () => {
    if (currentIndex + 1 < totalQuestions) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      finishQuiz(answers);
    }
  };

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setSearchParams({})}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#94A3B8] hover:text-white transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Exit Quiz
        </button>

        <div
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
            secondsLeft <= 30
              ? 'border-red-500/40 bg-red-500/15 text-red-300'
              : 'border-[#F59E0B]/30 bg-[#F59E0B]/15 text-[#F59E0B]'
          }`}
        >
          <Clock className="h-3.5 w-3.5" />
          {formatSeconds(secondsLeft)}
        </div>
      </div>

      {/* Progress Bar */}
      <div>
        <div className="flex items-center justify-between text-xs text-[#94A3B8] mb-1.5">
          <span className="font-semibold text-white">{activeSubject.name}</span>
          <span>
            Question {currentIndex + 1} of {totalQuestions}
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-[#1E293B]">
          <div
            className="h-full rounded-full bg-[#14B8A6] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <div className="rounded-2xl border border-slate-800 bg-[#1E293B] p-5 sm:p-7 space-y-5">
        <div>
          <span className="inline-block rounded-full bg-[#0F172A] border border-slate-700 px-3 py-1 text-[11px] font-semibold text-[#14B8A6]">
            {currentQuestion.topic}
          </span>
          <h2 className="mt-3 text-lg sm:text-xl font-bold leading-snug text-white">
            {currentQuestion.question}
          </h2>
        </div>

        {/* 4 Options */}
        <div className="space-y-2.5">
          {currentQuestion.options.map((option, idx) => {
            const letter = ['A', 'B', 'C', 'D'][idx];
            const isThisSelected = selectedOption === idx;
            const isThisCorrect = idx === currentQuestion.correctIndex;

            let cardClass =
              'border-slate-700 bg-[#0F172A] text-slate-200 hover:border-[#14B8A6]/70';
            if (hasAnswered) {
              if (isThisCorrect) {
                cardClass =
                  'border-[#14B8A6] bg-[#14B8A6]/15 text-white';
              } else if (isThisSelected && !isThisCorrect) {
                cardClass = 'border-red-500 bg-red-500/15 text-red-200';
              } else {
                cardClass = 'border-slate-800 bg-[#0F172A]/60 text-[#94A3B8] opacity-70';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={hasAnswered}
                onClick={() => handleSelectOption(idx)}
                className={`w-full flex items-center justify-between gap-3 rounded-xl border p-3.5 text-left text-sm font-medium transition ${cardClass}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-[#1E293B] text-xs font-bold text-white">
                    {letter}
                  </span>
                  <span className="break-words">{option}</span>
                </div>
                {hasAnswered && isThisCorrect && (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#14B8A6]" />
                )}
                {hasAnswered && isThisSelected && !isThisCorrect && (
                  <XCircle className="h-5 w-5 shrink-0 text-red-400" />
                )}
              </button>
            );
          })}
        </div>

        {/* Instant Feedback + Explanation */}
        {hasAnswered && (
          <div
            className={`rounded-xl border p-4 space-y-1.5 ${
              isCorrect
                ? 'border-[#14B8A6]/40 bg-[#14B8A6]/10'
                : 'border-red-500/40 bg-red-500/10'
            }`}
          >
            <p
              className={`text-xs font-bold uppercase tracking-wider ${
                isCorrect ? 'text-[#14B8A6]' : 'text-red-300'
              }`}
            >
              {isCorrect ? 'Correct!' : 'Incorrect'}
            </p>
            <p className="text-sm text-slate-200 leading-relaxed">
              {currentQuestion.explanation}
            </p>
          </div>
        )}

        {/* Next Button */}
        {hasAnswered && (
          <button
            type="button"
            onClick={handleNext}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#14B8A6] py-3 px-4 text-sm font-bold text-[#0F172A] hover:bg-[#0D9488] transition"
          >
            {currentIndex + 1 < totalQuestions ? 'Next Question' : 'View Results'}
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
};
