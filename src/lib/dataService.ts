import type { User } from '@supabase/supabase-js';
import type {
  Flashcard,
  LeaderboardEntry,
  LeaderboardPeriod,
  PdfDocument,
  PointsBreakdown,
  Profile,
  QuizQuestion,
  QuizResult,
  StudySummary,
} from '../types';
import {
  calculateStreakUpdate,
  getTodayIsoDate,
  POINTS_RULES,
  STORAGE_BUCKET_PDFS,
} from './constants';
import { requireSupabase } from './supabase';

function sanitizeFileName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9.-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Sanitizes text for PostgreSQL text/jsonb columns:
 * - Strips null bytes (\u0000) and control chars except \n and \t
 * - Strips lone UTF-16 surrogates
 * - Removes invalid \u escape sequences (including literal \u0000)
 */
export function sanitizePdfText(input: string): string {
  if (!input) return '';

  // Normalize CRLF/CR to LF first so \n is preserved
  const normalized = input.replace(/\r\n?/g, '\n');

  // Strip lone UTF-16 surrogates
  let withoutLoneSurrogates = '';
  for (let i = 0; i < normalized.length; i++) {
    const code = normalized.charCodeAt(i);
    if (code >= 0xd800 && code <= 0xdbff) {
      const next = normalized.charCodeAt(i + 1);
      if (next >= 0xdc00 && next <= 0xdfff) {
        withoutLoneSurrogates += normalized[i] + normalized[i + 1];
        i++;
      }
    } else if (code >= 0xdc00 && code <= 0xdfff) {
      // Skip lone low surrogate
    } else {
      withoutLoneSurrogates += normalized[i];
    }
  }

  // Remove \u0000 and all control characters except \t (0x09) and \n (0x0A), plus DEL (0x7F)
  // and strip literal \u0000 or invalid \uXXXX escape sequences
  return withoutLoneSurrogates
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\\u000[0-8bBcCeEfF]/g, '')
    .replace(/\\u001[0-9a-fA-F]/g, '')
    .replace(/\\u[dD][89a-fA-F][0-9a-fA-F]{2}/g, '')
    .replace(/\\u(?![0-9a-fA-F]{4})/g, '');
}

function sanitizeJsonValue<T>(value: T): T {
  if (typeof value === 'string') {
    return sanitizePdfText(value) as unknown as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeJsonValue(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[sanitizePdfText(k)] = sanitizeJsonValue(v);
    }
    return out as T;
  }
  return value;
}

function safeJsonRoundTrip<T>(fieldName: string, value: T, fallback: T): T {
  try {
    const sanitized = sanitizeJsonValue(value);
    const serialized = JSON.stringify(sanitized);
    return JSON.parse(serialized) as T;
  } catch (err) {
    const preview =
      typeof value === 'string'
        ? value.slice(0, 200)
        : JSON.stringify(value ?? '').slice(0, 200);
    console.error(`[PDF Sanitize] Field "${fieldName}" failed JSON round-trip:`, preview, err);
    return fallback;
  }
}

export async function fetchProfile(userId: string): Promise<Profile | null> {
  const client = requireSupabase();

  const { data, error } = await client
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data as Profile | null;
}

/**
 * Fetches the user's profile row, or creates one automatically if it doesn't exist yet
 * (e.g. after Google OAuth redirect or if the DB trigger didn't run).
 */
export async function ensureProfile(authUser: User): Promise<Profile> {
  const client = requireSupabase();

  const existing = await fetchProfile(authUser.id);
  if (existing) return existing;

  const meta = (authUser.user_metadata ?? {}) as Record<string, unknown>;
  const name =
    (typeof meta.full_name === 'string' && meta.full_name.trim()) ||
    (typeof meta.name === 'string' && meta.name.trim()) ||
    (authUser.email ? authUser.email.split('@')[0] : '') ||
    'Student';
  const school = typeof meta.school === 'string' ? meta.school.trim() : '';
  const level =
    typeof meta.level === 'string' && meta.level.trim()
      ? meta.level.trim()
      : 'Undergraduate';
  const avatar =
    (typeof meta.avatar === 'string' && meta.avatar.trim()) ||
    (typeof meta.avatar_url === 'string' && meta.avatar_url.trim()) ||
    (typeof meta.picture === 'string' && meta.picture.trim()) ||
    'indigo-owl';

  const { data: inserted, error: insertError } = await client
    .from('profiles')
    .upsert(
      {
        id: authUser.id,
        email: authUser.email ?? '',
        name,
        school,
        level,
        avatar,
      },
      { onConflict: 'id', ignoreDuplicates: true },
    )
    .select('*')
    .maybeSingle();

  if (insertError) {
    const retry = await fetchProfile(authUser.id);
    if (retry) return retry;
    throw new Error(insertError.message);
  }

  if (inserted) return inserted as Profile;

  const refetched = await fetchProfile(authUser.id);
  if (!refetched) {
    throw new Error('Could not create or load user profile.');
  }
  return refetched;
}

export async function updateProfile(
  userId: string,
  updates: Pick<Profile, 'name' | 'school' | 'level' | 'avatar'>,
): Promise<Profile> {
  const client = requireSupabase();

  const { data, error } = await client
    .from('profiles')
    .update({
      name: updates.name.trim(),
      school: updates.school.trim(),
      level: updates.level,
      avatar: updates.avatar,
    })
    .eq('id', userId)
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return data as Profile;
}

export async function listUserPdfs(userId: string): Promise<PdfDocument[]> {
  const client = requireSupabase();

  const { data, error } = await client
    .from('pdfs')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as PdfDocument[];
}

export async function getUserPdfById(
  pdfId: string,
  userId: string,
): Promise<PdfDocument | null> {
  const client = requireSupabase();

  const { data, error } = await client
    .from('pdfs')
    .select('*')
    .eq('id', pdfId)
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data as PdfDocument | null;
}

export async function uploadAndSavePdf(params: {
  userId: string;
  file: File;
  title: string;
  pageCount: number;
  rightsConfirmed: boolean;
  extractedText: string;
  summary: StudySummary;
  flashcards: Flashcard[];
  quiz: QuizQuestion[];
}): Promise<PdfDocument> {
  const client = requireSupabase();
  const safeName = sanitizeFileName(params.file.name) || 'document.pdf';
  const storagePath = `${params.userId}/${Date.now()}-${safeName}`;

  const { error: uploadError } = await client.storage
    .from(STORAGE_BUCKET_PDFS)
    .upload(storagePath, params.file, {
      contentType: 'application/pdf',
      upsert: false,
    });

  if (uploadError) {
    if (uploadError.message.toLowerCase().includes('bucket not found')) {
      throw new Error(
        'Storage bucket "pdfs" not found in your Supabase project. Run supabase/schema.sql in the Supabase SQL Editor (or create a private bucket named "pdfs" in Storage) and try again.',
      );
    }
    throw new Error(`Storage upload failed: ${uploadError.message}`);
  }

  const safeTitle =
    sanitizePdfText(params.title.trim()) ||
    sanitizePdfText(params.file.name.replace(/\.pdf$/i, '')) ||
    'Untitled PDF';
  const safeOriginalFileName = sanitizePdfText(params.file.name) || 'document.pdf';
  const safeExtractedText = sanitizePdfText(params.extractedText);

  const emptySummary: StudySummary = {
    overview: '',
    keyPoints: [],
    keywords: [],
    wordCount: 0,
    sentenceCount: 0,
    estimatedReadMinutes: 0,
  };

  const safeSummary = safeJsonRoundTrip('summary_json', params.summary, emptySummary);
  const safeFlashcards = safeJsonRoundTrip('flashcards_json', params.flashcards, []);
  const safeQuiz = safeJsonRoundTrip('quiz_json', params.quiz, []);

  const basePayload = {
    user_id: params.userId,
    title: safeTitle,
    file_name: safeOriginalFileName,
    storage_path: storagePath,
    file_size: params.file.size,
    page_count: params.pageCount,
    rights_confirmed: params.rightsConfirmed,
  };

  const { data, error: dbError } = await client
    .from('pdfs')
    .insert({
      ...basePayload,
      extracted_text: safeExtractedText,
      summary_json: safeSummary,
      flashcards_json: safeFlashcards,
      quiz_json: safeQuiz,
    })
    .select('*')
    .single();

  if (dbError) {
    console.error('[PDF DB Insert Error]', dbError.message, {
      title: safeTitle.slice(0, 200),
      file_name: safeOriginalFileName.slice(0, 200),
      extracted_text: safeExtractedText.slice(0, 200),
      summary_json: JSON.stringify(safeSummary).slice(0, 200),
      flashcards_json: JSON.stringify(safeFlashcards).slice(0, 200),
      quiz_json: JSON.stringify(safeQuiz).slice(0, 200),
    });

    // Retry once without extracted text / generated JSON so the PDF upload is not lost
    const { data: fallbackData, error: fallbackError } = await client
      .from('pdfs')
      .insert({
        ...basePayload,
        extracted_text: '',
        summary_json: emptySummary,
        flashcards_json: [],
        quiz_json: [],
      })
      .select('*')
      .single();

    if (fallbackError) {
      console.error('[PDF DB Fallback Insert Error]', fallbackError.message, {
        title: safeTitle.slice(0, 200),
        file_name: safeOriginalFileName.slice(0, 200),
      });
      await client.storage.from(STORAGE_BUCKET_PDFS).remove([storagePath]);
      throw new Error(`Database save failed: ${fallbackError.message}`);
    }

    return fallbackData as PdfDocument;
  }

  return data as PdfDocument;
}

export async function getPdfOpenUrl(pdf: PdfDocument): Promise<string | null> {
  const client = requireSupabase();

  const { data, error } = await client.storage
    .from(STORAGE_BUCKET_PDFS)
    .createSignedUrl(pdf.storage_path, 3600);

  if (error) {
    throw new Error(`Could not create signed URL: ${error.message}`);
  }
  return data.signedUrl;
}

export async function deleteUserPdf(pdf: PdfDocument, userId: string): Promise<void> {
  const client = requireSupabase();

  await client.storage.from(STORAGE_BUCKET_PDFS).remove([pdf.storage_path]);

  const { error } = await client
    .from('pdfs')
    .delete()
    .eq('id', pdf.id)
    .eq('user_id', userId);

  if (error) {
    throw new Error(`Failed to delete PDF: ${error.message}`);
  }
}

export async function recordQuizCompletion(params: {
  userId: string;
  currentProfile: Profile;
  pdfId: string | null;
  pdfTitle: string;
  correctAnswers: number;
  totalQuestions: number;
}): Promise<{ result: QuizResult; breakdown: PointsBreakdown; updatedProfile: Profile }> {
  const client = requireSupabase();

  const streakUpdate = calculateStreakUpdate(
    params.currentProfile.streak_days,
    params.currentProfile.last_active_date,
  );
  const pointsFromAnswers = params.correctAnswers * POINTS_RULES.CORRECT_ANSWER;
  const bonusFinishPoints = POINTS_RULES.FINISH_QUIZ;
  const totalPoints = pointsFromAnswers + bonusFinishPoints + streakUpdate.bonusStreakPoints;
  const todayIso = getTodayIsoDate();

  const { data: resultData, error: resultError } = await client
    .from('quiz_results')
    .insert({
      user_id: params.userId,
      pdf_id: params.pdfId,
      pdf_title: params.pdfTitle,
      correct_answers: params.correctAnswers,
      total_questions: params.totalQuestions,
      points_from_answers: pointsFromAnswers,
      bonus_finish_points: bonusFinishPoints,
      bonus_streak_points: streakUpdate.bonusStreakPoints,
      total_points: totalPoints,
    })
    .select('*')
    .single();

  if (resultError) {
    throw new Error(`Could not save quiz result: ${resultError.message}`);
  }

  const { data: profileData, error: profileError } = await client
    .from('profiles')
    .update({
      points: params.currentProfile.points + totalPoints,
      streak_days: streakUpdate.newStreakDays,
      last_active_date: todayIso,
    })
    .eq('id', params.userId)
    .select('*')
    .single();

  if (profileError) {
    throw new Error(`Could not update profile score: ${profileError.message}`);
  }

  return {
    result: resultData as QuizResult,
    updatedProfile: profileData as Profile,
    breakdown: {
      correctAnswers: params.correctAnswers,
      totalQuestions: params.totalQuestions,
      pointsFromAnswers,
      bonusFinishPoints,
      bonusStreakPoints: streakUpdate.bonusStreakPoints,
      totalPoints,
      newStreakDays: streakUpdate.newStreakDays,
      streakAwarded: streakUpdate.streakAwarded,
    },
  };
}

export async function listUserQuizResults(userId: string): Promise<QuizResult[]> {
  const client = requireSupabase();

  const { data, error } = await client
    .from('quiz_results')
    .select('*')
    .eq('user_id', userId)
    .order('completed_at', { ascending: false })
    .limit(20);

  if (error) throw new Error(error.message);
  return (data ?? []) as QuizResult[];
}

export async function fetchLeaderboard(period: LeaderboardPeriod): Promise<LeaderboardEntry[]> {
  const client = requireSupabase();

  const { data: rpcData, error: rpcError } = await client.rpc('get_leaderboard', {
    period,
  });

  if (!rpcError && Array.isArray(rpcData)) {
    return rpcData.map((row) => ({
      user_id: String(row.user_id),
      name: String(row.name || 'Student'),
      school: String(row.school || ''),
      level: String(row.level || 'Undergraduate'),
      avatar: String(row.avatar || 'indigo-owl'),
      streak_days: Number(row.streak_days ?? 0),
      points: Number(row.points ?? 0),
      rank: Number(row.rank ?? 1),
    }));
  }

  const { data, error } = await client
    .from('profiles')
    .select('id, name, school, level, avatar, streak_days, points')
    .order('points', { ascending: false })
    .limit(100);

  if (error) throw new Error(error.message);

  return (data ?? []).map((row, idx) => ({
    user_id: row.id as string,
    name: (row.name as string) || 'Student',
    school: (row.school as string) || '',
    level: (row.level as string) || 'Undergraduate',
    avatar: (row.avatar as string) || 'indigo-owl',
    streak_days: Number(row.streak_days ?? 0),
    points: Number(row.points ?? 0),
    rank: idx + 1,
  }));
}
