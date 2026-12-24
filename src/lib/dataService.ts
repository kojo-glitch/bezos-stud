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
import {
  demoDeletePdf,
  demoGetLeaderboard,
  demoGetPdfBlobUrl,
  demoGetPdfById,
  demoGetProfile,
  demoListPdfs,
  demoListQuizResults,
  demoRecordQuizResult,
  demoSavePdf,
  demoUpdateProfile,
} from './demoStore';
import { isDemoMode, supabase } from './supabase';

function sanitizeFileName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9.-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export async function fetchProfile(userId: string): Promise<Profile | null> {
  if (isDemoMode || !supabase) {
    return demoGetProfile(userId);
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data as Profile | null;
}

export async function updateProfile(
  userId: string,
  updates: Pick<Profile, 'name' | 'school' | 'level' | 'avatar'>,
): Promise<Profile> {
  if (isDemoMode || !supabase) {
    return demoUpdateProfile(userId, updates);
  }

  const { data, error } = await supabase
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
  if (isDemoMode || !supabase) {
    return demoListPdfs(userId);
  }

  const { data, error } = await supabase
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
  if (isDemoMode || !supabase) {
    return demoGetPdfById(pdfId, userId);
  }

  const { data, error } = await supabase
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
  const safeName = sanitizeFileName(params.file.name) || 'document.pdf';
  const storagePath = `${params.userId}/${Date.now()}-${safeName}`;

  if (isDemoMode || !supabase) {
    return demoSavePdf(
      {
        user_id: params.userId,
        title: params.title.trim() || params.file.name.replace(/\.pdf$/i, ''),
        file_name: params.file.name,
        storage_path: storagePath,
        file_size: params.file.size,
        page_count: params.pageCount,
        rights_confirmed: params.rightsConfirmed,
        extracted_text: params.extractedText,
        summary_json: params.summary,
        flashcards_json: params.flashcards,
        quiz_json: params.quiz,
      },
      params.file,
    );
  }

  // 1. Upload private PDF to Supabase Storage bucket "pdfs" under <user_id>/...
  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKET_PDFS)
    .upload(storagePath, params.file, {
      contentType: 'application/pdf',
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`Storage upload failed: ${uploadError.message}`);
  }

  // 2. Save metadata + extracted study pack to "pdfs" table
  const { data, error: dbError } = await supabase
    .from('pdfs')
    .insert({
      user_id: params.userId,
      title: params.title.trim() || params.file.name.replace(/\.pdf$/i, ''),
      file_name: params.file.name,
      storage_path: storagePath,
      file_size: params.file.size,
      page_count: params.pageCount,
      rights_confirmed: params.rightsConfirmed,
      extracted_text: params.extractedText,
      summary_json: params.summary,
      flashcards_json: params.flashcards,
      quiz_json: params.quiz,
    })
    .select('*')
    .single();

  if (dbError) {
    // Roll back orphaned storage object if DB insert fails
    await supabase.storage.from(STORAGE_BUCKET_PDFS).remove([storagePath]);
    throw new Error(`Database save failed: ${dbError.message}`);
  }

  return data as PdfDocument;
}

export async function getPdfOpenUrl(pdf: PdfDocument): Promise<string | null> {
  if (isDemoMode || !supabase) {
    return demoGetPdfBlobUrl(pdf);
  }

  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKET_PDFS)
    .createSignedUrl(pdf.storage_path, 3600);

  if (error) {
    throw new Error(`Could not create signed URL: ${error.message}`);
  }
  return data.signedUrl;
}

export async function deleteUserPdf(pdf: PdfDocument, userId: string): Promise<void> {
  if (isDemoMode || !supabase) {
    return demoDeletePdf(pdf.id, userId);
  }

  // Remove from Storage first (ignore if object already missing)
  await supabase.storage.from(STORAGE_BUCKET_PDFS).remove([pdf.storage_path]);

  const { error } = await supabase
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
  if (isDemoMode || !supabase) {
    return demoRecordQuizResult({
      userId: params.userId,
      pdfId: params.pdfId,
      pdfTitle: params.pdfTitle,
      correctAnswers: params.correctAnswers,
      totalQuestions: params.totalQuestions,
    });
  }

  const streakUpdate = calculateStreakUpdate(
    params.currentProfile.streak_days,
    params.currentProfile.last_active_date,
  );
  const pointsFromAnswers = params.correctAnswers * POINTS_RULES.CORRECT_ANSWER;
  const bonusFinishPoints = POINTS_RULES.FINISH_QUIZ;
  const totalPoints = pointsFromAnswers + bonusFinishPoints + streakUpdate.bonusStreakPoints;
  const todayIso = getTodayIsoDate();

  const { data: resultData, error: resultError } = await supabase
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

  const { data: profileData, error: profileError } = await supabase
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
  if (isDemoMode || !supabase) {
    return demoListQuizResults(userId);
  }

  const { data, error } = await supabase
    .from('quiz_results')
    .select('*')
    .eq('user_id', userId)
    .order('completed_at', { ascending: false })
    .limit(20);

  if (error) throw new Error(error.message);
  return (data ?? []) as QuizResult[];
}

export async function fetchLeaderboard(period: LeaderboardPeriod): Promise<LeaderboardEntry[]> {
  if (isDemoMode || !supabase) {
    return demoGetLeaderboard(period);
  }

  // Primary: use the safe SQL RPC function defined in supabase/schema.sql
  const { data: rpcData, error: rpcError } = await supabase.rpc('get_leaderboard', {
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

  // Fallback (if RPC hasn't been installed yet): read public profiles directly
  const { data, error } = await supabase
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
