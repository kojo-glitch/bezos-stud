import React, { useState } from 'react';
import { BookOpenCheck, Check, Clock, Copy, FileText, Hash, Sparkles } from 'lucide-react';
import type { StudySummary } from '../../types';

interface SummaryTabProps {
  summary: StudySummary;
  pageCount: number;
  title: string;
}

export const SummaryTab: React.FC<SummaryTabProps> = ({ summary, pageCount, title }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const text = [
      title,
      '',
      'OVERVIEW',
      summary.overview,
      '',
      'KEY TAKEAWAYS',
      ...summary.keyPoints.map((pt, idx) => `${idx + 1}. ${pt}`),
      '',
      `KEY TERMS: ${summary.keywords.map((k) => k.term).join(', ')}`,
    ].join('\n');

    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <FileText className="h-4 w-4 text-brand-500" />
            Pages
          </div>
          <p className="mt-1.5 text-2xl font-bold text-slate-900">{pageCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <BookOpenCheck className="h-4 w-4 text-emerald-500" />
            Words
          </div>
          <p className="mt-1.5 text-2xl font-bold text-slate-900">
            {summary.wordCount.toLocaleString()}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Clock className="h-4 w-4 text-amber-500" />
            Read time
          </div>
          <p className="mt-1.5 text-2xl font-bold text-slate-900">
            ~{summary.estimatedReadMinutes} min
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Hash className="h-4 w-4 text-violet-500" />
            Key terms
          </div>
          <p className="mt-1.5 text-2xl font-bold text-slate-900">{summary.keywords.length}</p>
        </div>
      </div>

      {/* Overview Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
              <Sparkles className="h-4 w-4" />
            </span>
            <h3 className="text-lg font-bold text-slate-900">Quick Overview</h3>
          </div>
          <button
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy summary
              </>
            )}
          </button>
        </div>
        <p className="text-sm sm:text-base leading-relaxed text-slate-700">{summary.overview}</p>
      </div>

      {/* Key Points */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
        <h3 className="text-lg font-bold text-slate-900 mb-4">Key Takeaways</h3>
        <ul className="space-y-3">
          {summary.keyPoints.map((point, idx) => (
            <li key={idx} className="flex items-start gap-3">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-700">
                {idx + 1}
              </span>
              <p className="text-sm leading-relaxed text-slate-700">{point}</p>
            </li>
          ))}
        </ul>
      </div>

      {/* Top Keywords */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
        <h3 className="text-lg font-bold text-slate-900 mb-1">Extracted Keywords</h3>
        <p className="text-xs text-slate-500 mb-4">
          Generated locally via keyword frequency extraction. Ready to upgrade with Gemini API.
        </p>
        <div className="flex flex-wrap gap-2">
          {summary.keywords.map(({ term, count }) => (
            <span
              key={term}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 capitalize"
            >
              {term}
              <span className="rounded-full bg-white px-1.5 py-0.5 text-[10px] font-bold text-brand-600 border border-slate-200">
                {count}
              </span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
