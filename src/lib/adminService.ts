import type {
  AdminQuestion,
  AdminSubject,
  AdminTopic,
  PdfDocument,
  Profile,
  QuizResult,
  UserRole,
} from '../types';
import { STORAGE_BUCKET_PDFS } from './constants';
import { requireSupabase } from './supabase';

export interface AdminPdfRow extends PdfDocument {
  owner_name: string;
  owner_email: string;
}

export interface AdminQuizResultRow extends QuizResult {
  user_name: string;
  user_email: string;
}

export interface AdminDashboardStats {
  totalUsers: number;
  totalPdfs: number;
  totalQuizzes: number;
  averageScorePct: number;
  recentSignups: Profile[];
  recentUploads: AdminPdfRow[];
}

export async function listAllProfiles(): Promise<Profile[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as Profile[];
}

export async function updateUserRole(userId: string, role: UserRole): Promise<Profile> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('profiles')
    .update({ role })
    .eq('id', userId)
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return data as Profile;
}

export async function listAllPdfs(): Promise<AdminPdfRow[]> {
  const client = requireSupabase();
  const [pdfsRes, profilesRes] = await Promise.all([
    client.from('pdfs').select('*').order('created_at', { ascending: false }),
    client.from('profiles').select('id, name, email'),
  ]);

  if (pdfsRes.error) throw new Error(pdfsRes.error.message);
  if (profilesRes.error) throw new Error(profilesRes.error.message);

  const profileMap = new Map<string, { name: string; email: string }>();
  for (const p of profilesRes.data ?? []) {
    profileMap.set(String(p.id), {
      name: String(p.name || 'Student'),
      email: String(p.email || ''),
    });
  }

  return ((pdfsRes.data ?? []) as PdfDocument[]).map((pdf) => {
    const owner = profileMap.get(pdf.user_id);
    return {
      ...pdf,
      owner_name: owner?.name || 'Unknown User',
      owner_email: owner?.email || '',
    };
  });
}

export async function adminDeletePdf(pdf: PdfDocument): Promise<void> {
  const client = requireSupabase();
  const { error: storageErr } = await client.storage
    .from(STORAGE_BUCKET_PDFS)
    .remove([pdf.storage_path]);

  if (storageErr) {
    console.error('[Admin Storage Remove Error]', storageErr.message);
  }

  const { error } = await client.from('pdfs').delete().eq('id', pdf.id);
  if (error) throw new Error(error.message);
}

export async function listAllQuizResults(): Promise<AdminQuizResultRow[]> {
  const client = requireSupabase();
  const [resultsRes, profilesRes] = await Promise.all([
    client.from('quiz_results').select('*').order('completed_at', { ascending: false }),
    client.from('profiles').select('id, name, email'),
  ]);

  if (resultsRes.error) throw new Error(resultsRes.error.message);
  if (profilesRes.error) throw new Error(profilesRes.error.message);

  const profileMap = new Map<string, { name: string; email: string }>();
  for (const p of profilesRes.data ?? []) {
    profileMap.set(String(p.id), {
      name: String(p.name || 'Student'),
      email: String(p.email || ''),
    });
  }

  return ((resultsRes.data ?? []) as QuizResult[]).map((row) => {
    const u = profileMap.get(row.user_id);
    return {
      ...row,
      user_name: u?.name || 'Unknown User',
      user_email: u?.email || '',
    };
  });
}

export async function fetchAdminDashboardStats(): Promise<AdminDashboardStats> {
  const [profiles, pdfs, results] = await Promise.all([
    listAllProfiles(),
    listAllPdfs(),
    listAllQuizResults(),
  ]);

  const totalQuizzes = results.length;
  const averageScorePct =
    totalQuizzes > 0
      ? Math.round(
          results.reduce((acc, r) => {
            const pct = r.total_questions > 0 ? (r.correct_answers / r.total_questions) * 100 : 0;
            return acc + pct;
          }, 0) / totalQuizzes,
        )
      : 0;

  return {
    totalUsers: profiles.length,
    totalPdfs: pdfs.length,
    totalQuizzes,
    averageScorePct,
    recentSignups: profiles.slice(0, 5),
    recentUploads: pdfs.slice(0, 5),
  };
}

// ---------------------------------------------------------------------------
// SUBJECTS CRUD
// ---------------------------------------------------------------------------

export async function listAdminSubjects(): Promise<AdminSubject[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('subjects')
    .select('*')
    .order('name', { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []) as AdminSubject[];
}

export async function createAdminSubject(payload: {
  name: string;
  short_name: string;
  tagline: string;
}): Promise<AdminSubject> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('subjects')
    .insert({
      name: payload.name.trim(),
      short_name: payload.short_name.trim(),
      tagline: payload.tagline.trim(),
    })
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return data as AdminSubject;
}

export async function updateAdminSubject(
  id: string,
  payload: { name: string; short_name: string; tagline: string },
): Promise<AdminSubject> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('subjects')
    .update({
      name: payload.name.trim(),
      short_name: payload.short_name.trim(),
      tagline: payload.tagline.trim(),
    })
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return data as AdminSubject;
}

export async function deleteAdminSubject(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('subjects').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// ---------------------------------------------------------------------------
// TOPICS CRUD
// ---------------------------------------------------------------------------

export async function listAdminTopics(): Promise<AdminTopic[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('topics')
    .select('*')
    .order('name', { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []) as AdminTopic[];
}

export async function createAdminTopic(payload: {
  subject_id: string;
  name: string;
  description: string;
}): Promise<AdminTopic> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('topics')
    .insert({
      subject_id: payload.subject_id,
      name: payload.name.trim(),
      description: payload.description.trim(),
    })
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return data as AdminTopic;
}

export async function updateAdminTopic(
  id: string,
  payload: { subject_id: string; name: string; description: string },
): Promise<AdminTopic> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('topics')
    .update({
      subject_id: payload.subject_id,
      name: payload.name.trim(),
      description: payload.description.trim(),
    })
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return data as AdminTopic;
}

export async function deleteAdminTopic(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('topics').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// ---------------------------------------------------------------------------
// QUESTIONS CRUD
// ---------------------------------------------------------------------------

export async function listAdminQuestions(): Promise<AdminQuestion[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('questions')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as AdminQuestion[];
}

export async function createAdminQuestion(payload: {
  subject_id: string;
  topic_id: string | null;
  question: string;
  options: [string, string, string, string];
  correct_index: number;
  explanation: string;
}): Promise<AdminQuestion> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('questions')
    .insert({
      subject_id: payload.subject_id,
      topic_id: payload.topic_id || null,
      question: payload.question.trim(),
      options: payload.options.map((o) => o.trim()),
      correct_index: payload.correct_index,
      explanation: payload.explanation.trim(),
    })
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return data as AdminQuestion;
}

export async function updateAdminQuestion(
  id: string,
  payload: {
    subject_id: string;
    topic_id: string | null;
    question: string;
    options: [string, string, string, string];
    correct_index: number;
    explanation: string;
  },
): Promise<AdminQuestion> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('questions')
    .update({
      subject_id: payload.subject_id,
      topic_id: payload.topic_id || null,
      question: payload.question.trim(),
      options: payload.options.map((o) => o.trim()),
      correct_index: payload.correct_index,
      explanation: payload.explanation.trim(),
    })
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return data as AdminQuestion;
}

export async function deleteAdminQuestion(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('questions').delete().eq('id', id);
  if (error) throw new Error(error.message);
}
