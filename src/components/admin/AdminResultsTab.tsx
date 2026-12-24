import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, Loader2, RefreshCw } from 'lucide-react';
import {
  listAllQuizResults,
  type AdminQuizResultRow,
} from '../../lib/adminService';
import { formatRelativeDate } from '../../lib/constants';

export const AdminResultsTab: React.FC = () => {
  const [results, setResults] = useState<AdminQuizResultRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [subjectFilter, setSubjectFilter] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listAllQuizResults();
      setResults(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load quiz results.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const subjectOptions = useMemo(() => {
    const set = new Set<string>();
    for (const r of results) {
      if (r.pdf_title) set.add(r.pdf_title);
    }
    return Array.from(set).sort();
  }, [results]);

  const filtered = useMemo(() => {
    if (!subjectFilter) return results;
    return results.filter((r) => r.pdf_title === subjectFilter);
  }, [results, subjectFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-white">Quiz Results ({filtered.length})</h2>
        <div className="flex items-center gap-2">
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="rounded-xl border border-slate-700 bg-[#1E293B] px-3 py-2 text-xs font-semibold text-white focus:border-[#14B8A6] focus:outline-none"
          >
            <option value="">All Quizzes / Subjects</option>
            {subjectOptions.map((title) => (
              <option key={title} value={title}>
                {title}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => void load()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#1E293B] px-3 py-2 text-xs font-semibold text-[#94A3B8] hover:text-white"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/15 p-3.5 text-sm text-red-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-14 text-sm text-[#94A3B8]">
          <Loader2 className="h-5 w-5 animate-spin text-[#14B8A6]" />
          Loading quiz results...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-[#1E293B] p-8 text-center text-sm text-[#94A3B8]">
          No quiz results found.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((r) => {
            const pct =
              r.total_questions > 0
                ? Math.round((r.correct_answers / r.total_questions) * 100)
                : 0;
            return (
              <div
                key={r.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-[#1E293B] p-4"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-white">{r.pdf_title}</p>
                  <p className="mt-0.5 truncate text-xs text-[#94A3B8]">
                    {r.user_name}
                    {r.user_email ? ` (${r.user_email})` : ''} ·{' '}
                    {formatRelativeDate(r.completed_at)}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="rounded-full bg-[#0F172A] border border-slate-700 px-3 py-1 text-xs font-semibold text-white">
                    {r.correct_answers}/{r.total_questions}
                  </span>
                  <span className="rounded-full bg-[#14B8A6]/15 border border-[#14B8A6]/30 px-3 py-1 text-xs font-bold text-[#14B8A6]">
                    {pct}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
