import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Lightbulb,
  Play,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getLessonById } from '../data/curriculum';
import {
  loadStudyState,
  recordLessonVisited,
  toggleLessonBookmark,
} from '../lib/studyProgress';

export const LessonPage: React.FC = () => {
  const { subjectId, lessonId } = useParams<{ subjectId: string; lessonId: string }>();
  const { user } = useAuth();

  const match = getLessonById(subjectId, lessonId);
  const [bookmarked, setBookmarked] = useState(false);

  useEffect(() => {
    if (!user || !match) return;
    recordLessonVisited(user.id, match.subject.id, match.lesson.id);
    const state = loadStudyState(user.id);
    setBookmarked(state.bookmarks.includes(match.lesson.id));
  }, [user, match]);

  if (!match) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-[#1E293B] p-8 text-center">
        <h1 className="text-xl font-bold text-white">Lesson not found</h1>
        <p className="mt-2 text-sm text-[#94A3B8]">
          This lesson does not exist or may have moved.
        </p>
        <Link
          to="/subjects"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#14B8A6] px-4 py-2.5 text-sm font-bold text-[#0F172A]"
        >
          Back to Subjects
        </Link>
      </div>
    );
  }

  const { subject, lesson } = match;
  const currentIdx = subject.lessons.findIndex((l) => l.id === lesson.id);
  const nextLesson =
    currentIdx >= 0 && currentIdx + 1 < subject.lessons.length
      ? subject.lessons[currentIdx + 1]
      : null;

  const handleToggleBookmark = () => {
    if (!user) return;
    const updated = toggleLessonBookmark(user.id, lesson.id);
    setBookmarked(updated.includes(lesson.id));
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Top Back + Bookmark */}
      <div className="flex items-center justify-between gap-3">
        <Link
          to={`/subjects?subject=${subject.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#94A3B8] hover:text-white transition"
        >
          <ArrowLeft className="h-4 w-4" />
          {subject.name}
        </Link>

        <button
          type="button"
          onClick={handleToggleBookmark}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
            bookmarked
              ? 'border-[#F59E0B] bg-[#F59E0B]/15 text-[#F59E0B]'
              : 'border-slate-700 bg-[#1E293B] text-[#94A3B8] hover:text-white'
          }`}
        >
          <Bookmark className={`h-4 w-4 ${bookmarked ? 'fill-current' : ''}`} />
          {bookmarked ? 'Bookmarked' : 'Bookmark'}
        </button>
      </div>

      {/* Lesson Header */}
      <article className="rounded-2xl border border-slate-800 bg-[#1E293B] p-6 sm:p-8 space-y-6">
        <div>
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="rounded-full bg-[#14B8A6]/15 border border-[#14B8A6]/30 px-3 py-1 font-semibold text-[#14B8A6]">
              {lesson.topic}
            </span>
            <span className="inline-flex items-center gap-1 text-[#94A3B8]">
              <Clock className="h-3.5 w-3.5" />
              {lesson.readMinutes} min read
            </span>
          </div>
          <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            {lesson.title}
          </h1>
        </div>

        {/* Summary */}
        <p className="text-sm sm:text-base leading-relaxed text-slate-200">
          {lesson.summary}
        </p>

        {/* Key Points */}
        <div className="rounded-xl border border-slate-700/80 bg-[#0F172A] p-5 space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#14B8A6]">
            Key Takeaways
          </h2>
          <ul className="space-y-2.5">
            {lesson.keyPoints.map((pt, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-200">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#14B8A6] mt-0.5" />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Worked Example */}
        <div className="rounded-xl border border-[#F59E0B]/30 bg-[#F59E0B]/10 p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F59E0B]">
            <Lightbulb className="h-4 w-4" />
            Worked Example
          </div>
          <p className="text-sm leading-relaxed text-amber-100">{lesson.example}</p>
        </div>

        {/* Action Buttons */}
        <div className="pt-2 flex flex-col sm:flex-row gap-3">
          <Link
            to={`/quiz?subject=${subject.id}`}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#14B8A6] px-5 py-3 text-sm font-bold text-[#0F172A] transition hover:bg-[#0D9488]"
          >
            <Play className="h-4 w-4" />
            Start {subject.shortName} Quiz
          </Link>

          {nextLesson && (
            <Link
              to={`/subjects/${subject.id}/lesson/${nextLesson.id}`}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-[#0F172A] px-5 py-3 text-sm font-semibold text-white hover:border-[#14B8A6] transition"
            >
              Next Lesson
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </article>
    </div>
  );
};
