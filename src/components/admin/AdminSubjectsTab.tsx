import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Edit2,
  Loader2,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import {
  createAdminSubject,
  createAdminTopic,
  deleteAdminSubject,
  deleteAdminTopic,
  listAdminSubjects,
  listAdminTopics,
  updateAdminSubject,
  updateAdminTopic,
} from '../../lib/adminService';
import type { AdminSubject, AdminTopic } from '../../types';

export const AdminSubjectsTab: React.FC = () => {
  const [subjects, setSubjects] = useState<AdminSubject[]>([]);
  const [topics, setTopics] = useState<AdminTopic[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Subject form
  const [editingSubject, setEditingSubject] = useState<AdminSubject | null>(null);
  const [subjName, setSubjName] = useState('');
  const [subjShort, setSubjShort] = useState('');
  const [subjTagline, setSubjTagline] = useState('');
  const [savingSubject, setSavingSubject] = useState(false);

  // Topic form
  const [editingTopic, setEditingTopic] = useState<AdminTopic | null>(null);
  const [topicSubjectId, setTopicSubjectId] = useState('');
  const [topicName, setTopicName] = useState('');
  const [topicDesc, setTopicDesc] = useState('');
  const [savingTopic, setSavingTopic] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [s, t] = await Promise.all([listAdminSubjects(), listAdminTopics()]);
      setSubjects(s);
      setTopics(t);
      if (s.length > 0 && !topicSubjectId) {
        setTopicSubjectId(s[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load subjects and topics.');
    } finally {
      setLoading(false);
    }
  }, [topicSubjectId]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleSaveSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjName.trim()) {
      setError('Subject name is required.');
      return;
    }
    setSavingSubject(true);
    setError(null);
    try {
      if (editingSubject) {
        const updated = await updateAdminSubject(editingSubject.id, {
          name: subjName,
          short_name: subjShort,
          tagline: subjTagline,
        });
        setSubjects((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      } else {
        const created = await createAdminSubject({
          name: subjName,
          short_name: subjShort,
          tagline: subjTagline,
        });
        setSubjects((prev) => [...prev, created]);
        if (!topicSubjectId) setTopicSubjectId(created.id);
      }
      setEditingSubject(null);
      setSubjName('');
      setSubjShort('');
      setSubjTagline('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save subject.');
    } finally {
      setSavingSubject(false);
    }
  };

  const handleDeleteSubject = async (s: AdminSubject) => {
    if (!window.confirm(`Delete subject "${s.name}" and all its topics/questions?`)) return;
    setError(null);
    try {
      await deleteAdminSubject(s.id);
      setSubjects((prev) => prev.filter((item) => item.id !== s.id));
      setTopics((prev) => prev.filter((t) => t.subject_id !== s.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete subject.');
    }
  };

  const handleSaveTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topicSubjectId || !topicName.trim()) {
      setError('Please select a subject and enter a topic name.');
      return;
    }
    setSavingTopic(true);
    setError(null);
    try {
      if (editingTopic) {
        const updated = await updateAdminTopic(editingTopic.id, {
          subject_id: topicSubjectId,
          name: topicName,
          description: topicDesc,
        });
        setTopics((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      } else {
        const created = await createAdminTopic({
          subject_id: topicSubjectId,
          name: topicName,
          description: topicDesc,
        });
        setTopics((prev) => [...prev, created]);
      }
      setEditingTopic(null);
      setTopicName('');
      setTopicDesc('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save topic.');
    } finally {
      setSavingTopic(false);
    }
  };

  const handleDeleteTopic = async (t: AdminTopic) => {
    if (!window.confirm(`Delete topic "${t.name}"?`)) return;
    setError(null);
    try {
      await deleteAdminTopic(t.id);
      setTopics((prev) => prev.filter((item) => item.id !== t.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete topic.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-white">Subjects & Topics</h2>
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

      {/* Forms */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Create / Edit Subject */}
        <form
          onSubmit={handleSaveSubject}
          className="rounded-2xl border border-slate-800 bg-[#1E293B] p-5 space-y-3.5"
        >
          <h3 className="text-sm font-bold text-white">
            {editingSubject ? 'Edit Subject' : 'Add Subject'}
          </h3>
          <input
            type="text"
            required
            value={subjName}
            onChange={(e) => setSubjName(e.target.value)}
            placeholder="Subject name (e.g. Mathematics)"
            className="w-full rounded-xl border border-slate-700 bg-[#0F172A] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#14B8A6] focus:outline-none"
          />
          <input
            type="text"
            value={subjShort}
            onChange={(e) => setSubjShort(e.target.value)}
            placeholder="Short name (e.g. Maths)"
            className="w-full rounded-xl border border-slate-700 bg-[#0F172A] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#14B8A6] focus:outline-none"
          />
          <input
            type="text"
            value={subjTagline}
            onChange={(e) => setSubjTagline(e.target.value)}
            placeholder="Tagline"
            className="w-full rounded-xl border border-slate-700 bg-[#0F172A] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#14B8A6] focus:outline-none"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={savingSubject}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#14B8A6] py-2.5 px-4 text-xs font-bold text-[#0F172A] disabled:opacity-60"
            >
              {savingSubject ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Plus className="h-3.5 w-3.5" />
              )}
              {editingSubject ? 'Update Subject' : 'Create Subject'}
            </button>
            {editingSubject && (
              <button
                type="button"
                onClick={() => {
                  setEditingSubject(null);
                  setSubjName('');
                  setSubjShort('');
                  setSubjTagline('');
                }}
                className="rounded-xl border border-slate-700 bg-[#0F172A] px-3 py-2 text-xs font-semibold text-white"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {/* Create / Edit Topic */}
        <form
          onSubmit={handleSaveTopic}
          className="rounded-2xl border border-slate-800 bg-[#1E293B] p-5 space-y-3.5"
        >
          <h3 className="text-sm font-bold text-white">
            {editingTopic ? 'Edit Topic' : 'Add Topic'}
          </h3>
          <select
            required
            value={topicSubjectId}
            onChange={(e) => setTopicSubjectId(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-[#0F172A] px-3.5 py-2.5 text-sm text-white focus:border-[#14B8A6] focus:outline-none"
          >
            <option value="">Select subject...</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            value={topicName}
            onChange={(e) => setTopicName(e.target.value)}
            placeholder="Topic name (e.g. Algebra)"
            className="w-full rounded-xl border border-slate-700 bg-[#0F172A] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#14B8A6] focus:outline-none"
          />
          <input
            type="text"
            value={topicDesc}
            onChange={(e) => setTopicDesc(e.target.value)}
            placeholder="Short description"
            className="w-full rounded-xl border border-slate-700 bg-[#0F172A] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#14B8A6] focus:outline-none"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={savingTopic || subjects.length === 0}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#F59E0B] py-2.5 px-4 text-xs font-bold text-[#0F172A] disabled:opacity-60"
            >
              {savingTopic ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Plus className="h-3.5 w-3.5" />
              )}
              {editingTopic ? 'Update Topic' : 'Create Topic'}
            </button>
            {editingTopic && (
              <button
                type="button"
                onClick={() => {
                  setEditingTopic(null);
                  setTopicName('');
                  setTopicDesc('');
                }}
                className="rounded-xl border border-slate-700 bg-[#0F172A] px-3 py-2 text-xs font-semibold text-white"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Subjects & Topics List */}
      {loading ? (
        <div className="flex items-center justify-center gap-2 py-12 text-sm text-[#94A3B8]">
          <Loader2 className="h-5 w-5 animate-spin text-[#14B8A6]" />
          Loading subjects...
        </div>
      ) : subjects.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-[#1E293B] p-8 text-center text-sm text-[#94A3B8]">
          No subjects in database yet. Add your first subject above.
        </div>
      ) : (
        <div className="space-y-4">
          {subjects.map((subject) => {
            const subjectTopics = topics.filter((t) => t.subject_id === subject.id);
            return (
              <div
                key={subject.id}
                className="rounded-2xl border border-slate-800 bg-[#1E293B] p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="text-base font-bold text-white">{subject.name}</h4>
                    <p className="text-xs text-[#94A3B8]">
                      {subject.tagline || 'No tagline'}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSubject(subject);
                        setSubjName(subject.name);
                        setSubjShort(subject.short_name);
                        setSubjTagline(subject.tagline);
                      }}
                      className="rounded-lg border border-slate-700 bg-[#0F172A] p-2 text-[#14B8A6] hover:border-[#14B8A6]"
                      aria-label={`Edit ${subject.name}`}
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteSubject(subject)}
                      className="rounded-lg border border-red-500/30 bg-red-500/10 p-2 text-red-300 hover:bg-red-500/20"
                      aria-label={`Delete ${subject.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {subjectTopics.length === 0 ? (
                  <p className="text-xs text-[#94A3B8]">No topics yet.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {subjectTopics.map((topic) => (
                      <div
                        key={topic.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-slate-700/80 bg-[#0F172A] p-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-white">
                            {topic.name}
                          </p>
                          {topic.description && (
                            <p className="truncate text-[11px] text-[#94A3B8]">
                              {topic.description}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingTopic(topic);
                              setTopicSubjectId(topic.subject_id);
                              setTopicName(topic.name);
                              setTopicDesc(topic.description);
                            }}
                            className="rounded p-1.5 text-[#14B8A6] hover:bg-slate-800"
                            aria-label={`Edit ${topic.name}`}
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteTopic(topic)}
                            className="rounded p-1.5 text-red-300 hover:bg-slate-800"
                            aria-label={`Delete ${topic.name}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
