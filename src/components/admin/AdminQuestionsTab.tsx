import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Edit2,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import {
  createAdminQuestion,
  deleteAdminQuestion,
  listAdminQuestions,
  listAdminSubjects,
  listAdminTopics,
  updateAdminQuestion,
} from '../../lib/adminService';
import type { AdminQuestion, AdminSubject, AdminTopic } from '../../types';

export const AdminQuestionsTab: React.FC = () => {
  const [subjects, setSubjects] = useState<AdminSubject[]>([]);
  const [topics, setTopics] = useState<AdminTopic[]>([]);
  const [questions, setQuestions] = useState<AdminQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [filterSubject, setFilterSubject] = useState('');
  const [search, setSearch] = useState('');

  // Form state
  const [editing, setEditing] = useState<AdminQuestion | null>(null);
  const [subjectId, setSubjectId] = useState('');
  const [topicId, setTopicId] = useState('');
  const [questionText, setQuestionText] = useState('');
  const [opt0, setOpt0] = useState('');
  const [opt1, setOpt1] = useState('');
  const [opt2, setOpt2] = useState('');
  const [opt3, setOpt3] = useState('');
  const [correctIndex, setCorrectIndex] = useState(0);
  const [explanation, setExplanation] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [s, t, q] = await Promise.all([
        listAdminSubjects(),
        listAdminTopics(),
        listAdminQuestions(),
      ]);
      setSubjects(s);
      setTopics(t);
      setQuestions(q);
      if (s.length > 0 && !subjectId) {
        setSubjectId(s[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load questions.');
    } finally {
      setLoading(false);
    }
  }, [subjectId]);

  useEffect(() => {
    void load();
  }, [load]);

  const availableTopics = useMemo(
    () => topics.filter((t) => t.subject_id === subjectId),
    [topics, subjectId],
  );

  const filteredQuestions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return questions.filter((item) => {
      if (filterSubject && item.subject_id !== filterSubject) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.explanation.toLowerCase().includes(q)
      );
    });
  }, [questions, filterSubject, search]);

  const resetForm = () => {
    setEditing(null);
    setQuestionText('');
    setOpt0('');
    setOpt1('');
    setOpt2('');
    setOpt3('');
    setCorrectIndex(0);
    setExplanation('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectId || !questionText.trim()) {
      setError('Subject and question text are required.');
      return;
    }
    if (!opt0.trim() || !opt1.trim() || !opt2.trim() || !opt3.trim()) {
      setError('All 4 answer options are required.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const payload = {
        subject_id: subjectId,
        topic_id: topicId || null,
        question: questionText,
        options: [opt0, opt1, opt2, opt3] as [string, string, string, string],
        correct_index: correctIndex,
        explanation,
      };
      if (editing) {
        const updated = await updateAdminQuestion(editing.id, payload);
        setQuestions((prev) => prev.map((q) => (q.id === updated.id ? updated : q)));
      } else {
        const created = await createAdminQuestion(payload);
        setQuestions((prev) => [created, ...prev]);
      }
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save question.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (q: AdminQuestion) => {
    if (!window.confirm('Delete this question?')) return;
    setError(null);
    try {
      await deleteAdminQuestion(q.id);
      setQuestions((prev) => prev.filter((item) => item.id !== q.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete question.');
    }
  };

  const subjectMap = useMemo(
    () => new Map(subjects.map((s) => [s.id, s.name])),
    [subjects],
  );
  const topicMap = useMemo(
    () => new Map(topics.map((t) => [t.id, t.name])),
    [topics],
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-white">Quiz Questions ({questions.length})</h2>
        <button
          type="button"
          onClick={() => void load()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#1E293B] px-3 py-1.5 text-xs font-semibold text-[#94A3B8] hover:text-white"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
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

      {/* Create / Edit Question Form */}
      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-slate-800 bg-[#1E293B] p-5 space-y-4"
      >
        <h3 className="text-sm font-bold text-white">
          {editing ? 'Edit Question' : 'Create Question'}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <select
            required
            value={subjectId}
            onChange={(e) => {
              setSubjectId(e.target.value);
              setTopicId('');
            }}
            className="rounded-xl border border-slate-700 bg-[#0F172A] px-3.5 py-2.5 text-sm text-white focus:border-[#14B8A6] focus:outline-none"
          >
            <option value="">Select subject...</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            value={topicId}
            onChange={(e) => setTopicId(e.target.value)}
            className="rounded-xl border border-slate-700 bg-[#0F172A] px-3.5 py-2.5 text-sm text-white focus:border-[#14B8A6] focus:outline-none"
          >
            <option value="">Optional topic...</option>
            {availableTopics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>

        <textarea
          required
          rows={2}
          value={questionText}
          onChange={(e) => setQuestionText(e.target.value)}
          placeholder="Question prompt..."
          className="w-full rounded-xl border border-slate-700 bg-[#0F172A] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#14B8A6] focus:outline-none"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            required
            value={opt0}
            onChange={(e) => setOpt0(e.target.value)}
            placeholder="Option A"
            className="rounded-xl border border-slate-700 bg-[#0F172A] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#14B8A6] focus:outline-none"
          />
          <input
            type="text"
            required
            value={opt1}
            onChange={(e) => setOpt1(e.target.value)}
            placeholder="Option B"
            className="rounded-xl border border-slate-700 bg-[#0F172A] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#14B8A6] focus:outline-none"
          />
          <input
            type="text"
            required
            value={opt2}
            onChange={(e) => setOpt2(e.target.value)}
            placeholder="Option C"
            className="rounded-xl border border-slate-700 bg-[#0F172A] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#14B8A6] focus:outline-none"
          />
          <input
            type="text"
            required
            value={opt3}
            onChange={(e) => setOpt3(e.target.value)}
            placeholder="Option D"
            className="rounded-xl border border-slate-700 bg-[#0F172A] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#14B8A6] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            value={correctIndex}
            onChange={(e) => setCorrectIndex(Number(e.target.value))}
            className="rounded-xl border border-slate-700 bg-[#0F172A] px-3.5 py-2.5 text-sm text-white focus:border-[#14B8A6] focus:outline-none"
          >
            <option value={0}>Correct: Option A</option>
            <option value={1}>Correct: Option B</option>
            <option value={2}>Correct: Option C</option>
            <option value={3}>Correct: Option D</option>
          </select>

          <input
            type="text"
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            placeholder="Explanation for the answer..."
            className="sm:col-span-2 rounded-xl border border-slate-700 bg-[#0F172A] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#14B8A6] focus:outline-none"
          />
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={saving || subjects.length === 0}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#14B8A6] py-2.5 px-5 text-xs font-bold text-[#0F172A] disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Plus className="h-3.5 w-3.5" />
            )}
            {editing ? 'Update Question' : 'Save Question'}
          </button>
          {editing && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl border border-slate-700 bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#94A3B8]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search questions..."
            className="w-full rounded-xl border border-slate-700 bg-[#1E293B] pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-[#94A3B8] focus:border-[#14B8A6] focus:outline-none"
          />
        </div>
        <select
          value={filterSubject}
          onChange={(e) => setFilterSubject(e.target.value)}
          className="rounded-xl border border-slate-700 bg-[#1E293B] px-3.5 py-2.5 text-sm text-white focus:border-[#14B8A6] focus:outline-none"
        >
          <option value="">All Subjects</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      {/* Questions List */}
      {loading ? (
        <div className="flex items-center justify-center gap-2 py-12 text-sm text-[#94A3B8]">
          <Loader2 className="h-5 w-5 animate-spin text-[#14B8A6]" />
          Loading questions...
        </div>
      ) : filteredQuestions.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-[#1E293B] p-8 text-center text-sm text-[#94A3B8]">
          No questions found.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredQuestions.map((q) => (
            <div
              key={q.id}
              className="rounded-2xl border border-slate-800 bg-[#1E293B] p-4 space-y-2"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
                    <span className="text-[#14B8A6]">
                      {subjectMap.get(q.subject_id) || 'Subject'}
                    </span>
                    {q.topic_id && topicMap.get(q.topic_id) && (
                      <span className="text-[#F59E0B]">· {topicMap.get(q.topic_id)}</span>
                    )}
                  </div>
                  <p className="mt-1 text-sm font-bold text-white">{q.question}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(q);
                      setSubjectId(q.subject_id);
                      setTopicId(q.topic_id || '');
                      setQuestionText(q.question);
                      setOpt0(q.options[0] ?? '');
                      setOpt1(q.options[1] ?? '');
                      setOpt2(q.options[2] ?? '');
                      setOpt3(q.options[3] ?? '');
                      setCorrectIndex(q.correct_index);
                      setExplanation(q.explanation);
                    }}
                    className="rounded-lg border border-slate-700 bg-[#0F172A] p-2 text-[#14B8A6]"
                    aria-label="Edit question"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(q)}
                    className="rounded-lg border border-red-500/30 bg-red-500/10 p-2 text-red-300"
                    aria-label="Delete question"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <p className="text-xs text-[#94A3B8]">
                Answer: <span className="text-[#5EEAD4] font-semibold">{q.options[q.correct_index]}</span>
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
