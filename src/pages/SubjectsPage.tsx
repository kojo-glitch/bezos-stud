import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Atom,
  Bookmark,
  BookOpen,
  Calculator,
  CheckCircle2,
  Globe2,
  Play,
  Search,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CURRICULUM, type SubjectId } from '../data/curriculum';
import { loadStudyState, toggleLessonBookmark } from '../lib/studyProgress';

const SUBJECT_ICONS: Record<SubjectId, React.ComponentType<{ className?: string }>> = {
  mathematics: Calculator,
  english: BookOpen,
  'integrated-science': Atom,
  'social-studies': Globe2,
};

export const SubjectsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const selectedSubjectParam = searchParams.get('subject') as SubjectId | null;

  const [query, setQuery] = useState('');
  const [showBookmarkedOnly, setShowBookmarkedOnly] = useState(false);
  const [bookmarks, setBookmarks] = useState<string[]>(() =>
    user ? loadStudyState(user.id).bookmarks : [],
  );
  const completedLessons = useMemo(
    () => (user ? loadStudyState(user.id).completedLessons : []),
    [user],
  );

  const handleToggleBookmark = (lessonId: string) => {
    if (!user) return;
    setBookmarks(toggleLessonBookmark(user.id, lessonId));
  };

  const filteredSubjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CURRICULUM.filter(
      (subj) => !selectedSubjectParam || subj.id === selectedSubjectParam,
    )
      .map((subj) => {
        const lessons = subj.lessons.filter((lesson) => {
          if (showBookmarkedOnly && !bookmarks.includes(lesson.id)) return false;
          if (!q) return true;
          return (
            lesson.title.toLowerCase().includes(q) ||
            lesson.topic.toLowerCase().includes(q) ||
            subj.name.toLowerCase().includes(q)
          );
        });
        return { ...subj, lessons };
      })
      .filter((subj) => subj.lessons.length > 0 || (!q && !showBookmarkedOnly));
  }, [query, selectedSubjectParam, showBookmarkedOnly, bookmarks]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
          Subjects & Topics
        </h1>
        <p className="mt-1 text-sm text-[#94A3B8]">
          Explore original notes across Mathematics, English, Integrated Science, and Social Studies.
        </p>
      </div>

      {/* Search & Filter Controls */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#94A3B8]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search topics or lessons (e.g., Algebra, Constitution)..."
            className="w-full rounded-xl border border-slate-700 bg-[#1E293B] pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-[#94A3B8] focus:border-[#14B8A6] focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={() => setShowBookmarkedOnly((prev) => !prev)}
          className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
            showBookmarkedOnly
              ? 'border-[#F59E0B] bg-[#F59E0B]/15 text-[#F59E0B]'
              : 'border-slate-700 bg-[#1E293B] text-[#94A3B8] hover:text-white'
          }`}
        >
          <Bookmark className="h-4 w-4" />
          Bookmarked ({bookmarks.length})
        </button>
      </div>

      {/* Subject Filter Pills */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSearchParams({})}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
            !selectedSubjectParam
              ? 'bg-[#14B8A6] text-[#0F172A]'
              : 'bg-[#1E293B] text-[#94A3B8] border border-slate-700 hover:text-white'
          }`}
        >
          All Subjects
        </button>
        {CURRICULUM.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setSearchParams({ subject: s.id })}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              selectedSubjectParam === s.id
                ? 'bg-[#14B8A6] text-[#0F172A]'
                : 'bg-[#1E293B] text-[#94A3B8] border border-slate-700 hover:text-white'
            }`}
          >
            {s.name}
          </button>
        ))}
      </div>

      {/* Subjects & Lessons List */}
      {filteredSubjects.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-[#1E293B] p-8 text-center">
          <p className="text-sm font-semibold text-white">No matching lessons found</p>
          <p className="mt-1 text-xs text-[#94A3B8]">
            Try clearing your search or bookmark filter.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredSubjects.map((subject) => {
            const Icon = SUBJECT_ICONS[subject.id];
            return (
              <section
                key={subject.id}
                className="rounded-2xl border border-slate-800 bg-[#1E293B] p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F172A] border border-slate-700 text-[#14B8A6]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-white">{subject.name}</h2>
                      <p className="text-xs text-[#94A3B8]">{subject.tagline}</p>
                    </div>
                  </div>
                  <Link
                    to={`/quiz?subject=${subject.id}`}
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#14B8A6] px-4 py-2 text-xs font-bold text-[#0F172A] hover:bg-[#0D9488] transition"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Start Subject Quiz
                  </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {subject.lessons.map((lesson) => {
                    const isBookmarked = bookmarks.includes(lesson.id);
                    const isVisited = completedLessons.includes(lesson.id);
                    return (
                      <div
                        key={lesson.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-700/80 bg-[#0F172A] p-3.5 transition hover:border-[#14B8A6]/60"
                      >
                        <Link
                          to={`/subjects/${subject.id}/lesson/${lesson.id}`}
                          className="min-w-0 flex-1"
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#14B8A6]">
                              {lesson.topic}
                            </span>
                            {isVisited && (
                              <CheckCircle2 className="h-3.5 w-3.5 text-[#14B8A6] shrink-0" />
                            )}
                          </div>
                          <p className="mt-0.5 truncate text-sm font-bold text-white">
                            {lesson.title}
                          </p>
                          <p className="mt-0.5 text-xs text-[#94A3B8]">
                            {lesson.readMinutes} min read
                          </p>
                        </Link>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleToggleBookmark(lesson.id)}
                            aria-label={
                              isBookmarked ? 'Remove bookmark' : 'Bookmark lesson'
                            }
                            className={`rounded-lg p-2 transition ${
                              isBookmarked
                                ? 'bg-[#F59E0B]/15 text-[#F59E0B]'
                                : 'text-[#94A3B8] hover:bg-slate-800 hover:text-white'
                            }`}
                          >
                            <Bookmark
                              className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`}
                            />
                          </button>
                          <Link
                            to={`/subjects/${subject.id}/lesson/${lesson.id}`}
                            className="rounded-lg p-2 text-[#94A3B8] hover:bg-slate-800 hover:text-[#14B8A6] transition"
                            aria-label={`Open ${lesson.title}`}
                          >
                            <ArrowRight className="h-4 w-4" />
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};
