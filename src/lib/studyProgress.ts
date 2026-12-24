import type { SubjectId } from '../data/curriculum';

export interface LocalStudyAttempt {
  id: string;
  subjectId: SubjectId | 'pdf';
  title: string;
  correct: number;
  total: number;
  percentage: number;
  completedAt: string;
}

interface UserStudyState {
  bookmarks: string[]; // lesson IDs
  completedLessons: string[]; // lesson IDs
  lastLesson: { subjectId: SubjectId; lessonId: string } | null;
  attempts: LocalStudyAttempt[];
  dailyGoalTarget: number;
}

const DEFAULT_STATE: UserStudyState = {
  bookmarks: [],
  completedLessons: [],
  lastLesson: null,
  attempts: [],
  dailyGoalTarget: 2,
};

function storageKey(userId: string): string {
  return `bezosstudy:progress:${userId}`;
}

export function loadStudyState(userId: string): UserStudyState {
  try {
    const raw = localStorage.getItem(storageKey(userId));
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw) as Partial<UserStudyState>;
    return {
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
      lastLesson: parsed.lastLesson ?? null,
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
      dailyGoalTarget:
        typeof parsed.dailyGoalTarget === 'number' && parsed.dailyGoalTarget > 0
          ? parsed.dailyGoalTarget
          : 2,
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

function saveStudyState(userId: string, state: UserStudyState): void {
  try {
    localStorage.setItem(storageKey(userId), JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function toggleLessonBookmark(userId: string, lessonId: string): string[] {
  const state = loadStudyState(userId);
  const exists = state.bookmarks.includes(lessonId);
  const bookmarks = exists
    ? state.bookmarks.filter((id) => id !== lessonId)
    : [lessonId, ...state.bookmarks];
  saveStudyState(userId, { ...state, bookmarks });
  return bookmarks;
}

export function recordLessonVisited(
  userId: string,
  subjectId: SubjectId,
  lessonId: string,
): void {
  const state = loadStudyState(userId);
  const completedLessons = state.completedLessons.includes(lessonId)
    ? state.completedLessons
    : [...state.completedLessons, lessonId];
  saveStudyState(userId, {
    ...state,
    completedLessons,
    lastLesson: { subjectId, lessonId },
  });
}

export function recordLocalQuizAttempt(
  userId: string,
  attempt: Omit<LocalStudyAttempt, 'id' | 'completedAt'>,
): LocalStudyAttempt {
  const state = loadStudyState(userId);
  const created: LocalStudyAttempt = {
    ...attempt,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    completedAt: new Date().toISOString(),
  };
  saveStudyState(userId, {
    ...state,
    attempts: [created, ...state.attempts].slice(0, 50),
  });
  return created;
}

export function getTodayCompletedCount(userId: string): number {
  const state = loadStudyState(userId);
  const today = new Date().toISOString().slice(0, 10);
  const todayQuizzes = state.attempts.filter((a) => a.completedAt.startsWith(today)).length;
  return todayQuizzes;
}
