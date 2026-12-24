export const MAX_PDF_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_PDF_SIZE_LABEL = '10 MB';
export const STORAGE_BUCKET_PDFS = 'pdfs';

export const POINTS_RULES = {
  CORRECT_ANSWER: 10,
  FINISH_QUIZ: 50,
  DAILY_STREAK: 20,
} as const;

export const EDUCATION_LEVELS = [
  'High School',
  'Undergraduate',
  'Postgraduate',
  'PhD / Researcher',
  'Lifelong Learner',
] as const;

export interface AvatarPreset {
  id: string;
  label: string;
  emoji: string;
  gradient: string;
}

export const AVATAR_PRESETS: AvatarPreset[] = [
  { id: 'indigo-owl', label: 'Owl', emoji: '🦉', gradient: 'from-indigo-500 to-violet-600' },
  { id: 'emerald-rocket', label: 'Rocket', emoji: '🚀', gradient: 'from-emerald-500 to-teal-600' },
  { id: 'amber-fox', label: 'Fox', emoji: '🦊', gradient: 'from-amber-400 to-orange-500' },
  { id: 'sky-astro', label: 'Scholar', emoji: '🎓', gradient: 'from-sky-500 to-blue-600' },
  { id: 'rose-spark', label: 'Spark', emoji: '⚡', gradient: 'from-rose-500 to-pink-600' },
  { id: 'slate-book', label: 'Reader', emoji: '📚', gradient: 'from-slate-600 to-slate-800' },
  { id: 'violet-brain', label: 'Mind', emoji: '🧠', gradient: 'from-purple-500 to-fuchsia-600' },
  { id: 'cyan-leaf', label: 'Focus', emoji: '🌿', gradient: 'from-cyan-500 to-emerald-500' },
];

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(i === 0 ? 0 : 1))} ${sizes[i]}`;
}

export function formatRelativeDate(isoDate: string): string {
  const date = new Date(isoDate);
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getYesterdayIsoDate(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function calculateStreakUpdate(
  currentStreak: number,
  lastActiveDate: string | null,
): { newStreakDays: number; streakAwarded: boolean; bonusStreakPoints: number } {
  const today = getTodayIsoDate();
  const yesterday = getYesterdayIsoDate();

  if (lastActiveDate === today) {
    // Already earned today's daily streak bonus
    return {
      newStreakDays: Math.max(currentStreak, 1),
      streakAwarded: false,
      bonusStreakPoints: 0,
    };
  }

  if (lastActiveDate === yesterday) {
    return {
      newStreakDays: currentStreak + 1,
      streakAwarded: true,
      bonusStreakPoints: POINTS_RULES.DAILY_STREAK,
    };
  }

  // First quiz ever or streak reset
  return {
    newStreakDays: 1,
    streakAwarded: true,
    bonusStreakPoints: POINTS_RULES.DAILY_STREAK,
  };
}
