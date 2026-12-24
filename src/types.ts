export type UserRole = 'student' | 'admin';

export interface Profile {
  id: string;
  email?: string;
  name: string;
  school: string;
  level: string;
  avatar: string;
  role?: UserRole;
  points: number;
  streak_days: number;
  last_active_date: string | null;
  created_at: string;
  updated_at?: string;
}

export interface AdminSubject {
  id: string;
  name: string;
  short_name: string;
  tagline: string;
  created_at: string;
  updated_at?: string;
}

export interface AdminTopic {
  id: string;
  subject_id: string;
  name: string;
  description: string;
  created_at: string;
  updated_at?: string;
}

export interface AdminQuestion {
  id: string;
  subject_id: string;
  topic_id: string | null;
  question: string;
  options: [string, string, string, string];
  correct_index: number;
  explanation: string;
  created_at: string;
  updated_at?: string;
}

export interface StudySummary {
  overview: string;
  keyPoints: string[];
  keywords: { term: string; count: number }[];
  wordCount: number;
  sentenceCount: number;
  estimatedReadMinutes: number;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  keyword: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  keyword: string;
  source: 'keyword' | 'gemini';
}

export interface PdfDocument {
  id: string;
  user_id: string;
  title: string;
  file_name: string;
  storage_path: string;
  file_size: number;
  page_count: number;
  rights_confirmed: boolean;
  extracted_text: string;
  summary_json: StudySummary;
  flashcards_json: Flashcard[];
  quiz_json: QuizQuestion[];
  created_at: string;
  /** Optional local demo preview URL or transient object URL */
  demo_blob_key?: string;
}

export interface QuizResult {
  id: string;
  user_id: string;
  pdf_id: string | null;
  pdf_title: string;
  correct_answers: number;
  total_questions: number;
  points_from_answers: number;
  bonus_finish_points: number;
  bonus_streak_points: number;
  total_points: number;
  completed_at: string;
}

export interface LeaderboardEntry {
  user_id: string;
  name: string;
  school: string;
  level: string;
  avatar: string;
  streak_days: number;
  points: number;
  rank: number;
}

export type LeaderboardPeriod = 'week' | 'all';

export interface PointsBreakdown {
  correctAnswers: number;
  totalQuestions: number;
  pointsFromAnswers: number;
  bonusFinishPoints: number;
  bonusStreakPoints: number;
  totalPoints: number;
  newStreakDays: number;
  streakAwarded: boolean;
}

export interface AuthUser {
  id: string;
  email: string;
}
