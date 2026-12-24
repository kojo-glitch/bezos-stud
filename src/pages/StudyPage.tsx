import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpenText,
  ExternalLink,
  FileText,
  HelpCircle,
  Layers,
  Loader2,
  ScrollText,
} from 'lucide-react';
import { AuthGate } from '../components/AuthGate';
import { FlashcardsTab } from '../components/study/FlashcardsTab';
import { QuizTab } from '../components/study/QuizTab';
import { SummaryTab } from '../components/study/SummaryTab';
import { useAuth } from '../context/AuthContext';
import { formatBytes } from '../lib/constants';
import { getPdfOpenUrl, getUserPdfById } from '../lib/dataService';
import type { PdfDocument } from '../types';

type StudyTab = 'summary' | 'flashcards' | 'quiz' | 'text';

export const StudyPage: React.FC = () => {
  const { pdfId } = useParams<{ pdfId: string }>();
  const { user } = useAuth();
  const [pdf, setPdf] = useState<PdfDocument | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<StudyTab>('summary');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !pdfId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    getUserPdfById(pdfId, user.id)
      .then((doc) => {
        setPdf(doc);
        if (!doc) setError('PDF not found or you do not have access to it.');
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Failed to load PDF.');
      })
      .finally(() => setLoading(false));
  }, [pdfId, user]);

  if (!user) {
    return (
      <AuthGate
        title="Sign in to access this study pack"
        description="PDFs and generated study materials are strictly private to their owner."
      />
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-500">
        <Loader2 className="h-7 w-7 animate-spin text-brand-600 mb-3" />
        <p className="text-sm font-medium">Loading study studio...</p>
      </div>
    );
  }

  if (error || !pdf) {
    return (
      <div className="mx-auto max-w-lg py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-card">
          <FileText className="mx-auto mb-3 h-10 w-10 text-slate-300" />
          <h2 className="text-lg font-bold text-slate-900">Unable to load study pack</h2>
          <p className="mt-1 text-sm text-slate-500">{error}</p>
          <Link
            to="/upload"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to My PDFs
          </Link>
        </div>
      </div>
    );
  }

  const handleOpenRawPdf = async () => {
    const url = await getPdfOpenUrl(pdf);
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
    } else {
      setActiveTab('text');
    }
  };

  const tabs: { id: StudyTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: string }[] = [
    { id: 'summary', label: 'Summary', icon: BookOpenText },
    {
      id: 'flashcards',
      label: 'Flashcards',
      icon: Layers,
      badge: String(pdf.flashcards_json.length),
    },
    {
      id: 'quiz',
      label: 'Quiz',
      icon: HelpCircle,
      badge: `${pdf.quiz_json.length} Qs`,
    },
    { id: 'text', label: 'Extracted Text', icon: ScrollText },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <Link
            to="/upload"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to My PDFs
          </Link>
          <h1 className="truncate text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            {pdf.title}
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            {pdf.file_name} · {formatBytes(pdf.file_size)} · {pdf.page_count} page
            {pdf.page_count === 1 ? '' : 's'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenRawPdf}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Open Original PDF
        </button>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto gap-1.5 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-card">
        {tabs.map(({ id, label, icon: Icon, badge }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === id
                ? 'bg-brand-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
            {badge && (
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                  activeTab === id
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab Body */}
      {activeTab === 'summary' && (
        <SummaryTab summary={pdf.summary_json} pageCount={pdf.page_count} title={pdf.title} />
      )}
      {activeTab === 'flashcards' && <FlashcardsTab cards={pdf.flashcards_json} />}
      {activeTab === 'quiz' && (
        <QuizTab pdfId={pdf.id} pdfTitle={pdf.title} questions={pdf.quiz_json} />
      )}
      {activeTab === 'text' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
          <h3 className="text-base font-bold text-slate-900 mb-3">
            Raw Extracted Text (via pdf.js)
          </h3>
          <pre className="max-h-[540px] overflow-auto whitespace-pre-wrap rounded-xl bg-slate-50 p-4 font-sans text-sm leading-relaxed text-slate-700 border border-slate-100">
            {pdf.extracted_text}
          </pre>
        </div>
      )}
    </div>
  );
};
