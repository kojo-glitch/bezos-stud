import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, FileText, HelpCircle, Loader2, Sparkles } from 'lucide-react';
import { QuizTab } from '../components/study/QuizTab';
import { useAuth } from '../context/AuthContext';
import { listUserPdfs } from '../lib/dataService';
import { generateQuizFromText } from '../lib/studyGenerator';
import type { PdfDocument, QuizQuestion } from '../types';
import { SUBJECTS } from './SubjectsPage';

export const QuizHubPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const subjectParam = searchParams.get('subject');

  const [pdfs, setPdfs] = useState<PdfDocument[]>([]);
  const [activeTitle, setActiveTitle] = useState<string | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      setPdfs([]);
      return;
    }
    listUserPdfs(user.id)
      .then(setPdfs)
      .catch(() => setPdfs([]));
  }, [user]);

  useEffect(() => {
    if (!subjectParam) {
      setActiveTitle(null);
      setQuestions([]);
      return;
    }
    const found = SUBJECTS.find((s) => s.id === subjectParam);
    if (!found) return;

    setLoading(true);
    generateQuizFromText(found.sampleQuizText, {
      questionCount: 10,
      title: `${found.name} Practice Quiz`,
    })
      .then((qs) => {
        setActiveTitle(`${found.name} Practice Quiz`);
        setQuestions(qs);
      })
      .finally(() => setLoading(false));
  }, [subjectParam]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-500">
        <Loader2 className="h-7 w-7 animate-spin text-brand-600 mb-3" />
        <p className="text-sm font-medium">Building your 10-question quiz...</p>
      </div>
    );
  }

  if (activeTitle && questions.length > 0) {
    return (
      <div className="space-y-6">
        <div>
          <button
            type="button"
            onClick={() => setSearchParams({})}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Quizzes
          </button>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            {activeTitle}
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            +10 pts per correct answer · +50 pts finish bonus · +20 pts daily streak
          </p>
        </div>

        <QuizTab pdfId={null} pdfTitle={activeTitle} questions={questions} />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          Quiz Arena
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Test yourself with a 10-question quiz from one of your uploaded PDFs or a built-in subject pack.
        </p>
      </div>

      {/* User PDF Quizzes */}
      {pdfs.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <FileText className="h-5 w-5 text-brand-600" />
            From My PDFs
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pdfs.map((pdf) => (
              <div
                key={pdf.id}
                className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-card"
              >
                <div className="min-w-0">
                  <p className="truncate text-base font-bold text-slate-900">{pdf.title}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {pdf.quiz_json.length} questions · {pdf.page_count} page
                    {pdf.page_count === 1 ? '' : 's'}
                  </p>
                </div>
                <Link
                  to={`/study/${pdf.id}`}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Open
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Subject Practice Quizzes */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-amber-500" />
            Quick Subject Quizzes
          </h2>
          <Link to="/subjects" className="text-xs font-semibold text-brand-600 hover:underline">
            Browse all subjects
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SUBJECTS.map((subject) => {
            const Icon = subject.icon;
            return (
              <button
                key={subject.id}
                type="button"
                onClick={() => setSearchParams({ subject: subject.id })}
                className="flex flex-col items-start rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-card transition hover:border-brand-300 hover:shadow-card-hover"
              >
                <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${subject.iconBg}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <p className="text-sm font-bold text-slate-900">{subject.name}</p>
                <p className="mt-1 text-xs text-slate-500 inline-flex items-center gap-1">
                  <HelpCircle className="h-3.5 w-3.5 text-brand-500" />
                  10 questions
                </p>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
