import type {
  AuthUser,
  LeaderboardEntry,
  LeaderboardPeriod,
  PdfDocument,
  PointsBreakdown,
  Profile,
  QuizResult,
} from '../types';
import {
  calculateStreakUpdate,
  getTodayIsoDate,
  getYesterdayIsoDate,
  POINTS_RULES,
} from './constants';
import {
  generateFlashcardsFromText,
  generateQuizFromText,
  generateSummaryFromText,
  SAMPLE_STUDY_TEXT,
  SAMPLE_STUDY_TITLE,
} from './studyGenerator';

const KEYS = {
  SESSION: 'bezosstudy_demo_session',
  USERS: 'bezosstudy_demo_users',
  PROFILES: 'bezosstudy_demo_profiles',
  PDFS: 'bezosstudy_demo_pdfs',
  RESULTS: 'bezosstudy_demo_quiz_results',
} as const;

interface DemoUserRecord {
  id: string;
  email: string;
  password: string;
}

// In-memory blob URL registry so uploaded PDFs can be opened during the current browser session
const runtimeBlobUrls = new Map<string, string>();

const SEED_PEERS: { profile: Profile; weekPoints: number }[] = [
  {
    profile: {
      id: 'demo-peer-1',
      name: 'Maya Lin',
      school: 'Stanford University',
      level: 'Undergraduate',
      avatar: 'emerald-rocket',
      points: 1840,
      streak_days: 12,
      last_active_date: getTodayIsoDate(),
      created_at: new Date(Date.now() - 40 * 86400000).toISOString(),
    },
    weekPoints: 410,
  },
  {
    profile: {
      id: 'demo-peer-2',
      name: 'Jordan Patel',
      school: 'MIT',
      level: 'Postgraduate',
      avatar: 'sky-astro',
      points: 1620,
      streak_days: 9,
      last_active_date: getTodayIsoDate(),
      created_at: new Date(Date.now() - 35 * 86400000).toISOString(),
    },
    weekPoints: 360,
  },
  {
    profile: {
      id: 'demo-peer-3',
      name: 'Sofia Reyes',
      school: 'UC Berkeley',
      level: 'Undergraduate',
      avatar: 'amber-fox',
      points: 1490,
      streak_days: 7,
      last_active_date: getTodayIsoDate(),
      created_at: new Date(Date.now() - 30 * 86400000).toISOString(),
    },
    weekPoints: 290,
  },
  {
    profile: {
      id: 'demo-peer-4',
      name: 'Liam O’Connor',
      school: 'University of Oxford',
      level: 'Undergraduate',
      avatar: 'slate-book',
      points: 1210,
      streak_days: 5,
      last_active_date: getTodayIsoDate(),
      created_at: new Date(Date.now() - 28 * 86400000).toISOString(),
    },
    weekPoints: 230,
  },
  {
    profile: {
      id: 'demo-peer-5',
      name: 'Amara Okafor',
      school: 'Imperial College London',
      level: 'PhD / Researcher',
      avatar: 'violet-brain',
      points: 980,
      streak_days: 4,
      last_active_date: getTodayIsoDate(),
      created_at: new Date(Date.now() - 21 * 86400000).toISOString(),
    },
    weekPoints: 180,
  },
  {
    profile: {
      id: 'demo-peer-6',
      name: 'Noah Kim',
      school: 'University of Toronto',
      level: 'High School',
      avatar: 'cyan-leaf',
      points: 760,
      streak_days: 3,
      last_active_date: getTodayIsoDate(),
      created_at: new Date(Date.now() - 18 * 86400000).toISOString(),
    },
    weekPoints: 140,
  },
  {
    profile: {
      id: 'demo-peer-7',
      name: 'Chloe Moreau',
      school: 'ETH Zurich',
      level: 'Postgraduate',
      avatar: 'rose-spark',
      points: 540,
      streak_days: 2,
      last_active_date: getTodayIsoDate(),
      created_at: new Date(Date.now() - 14 * 86400000).toISOString(),
    },
    weekPoints: 110,
  },
];

const DEMO_DEFAULT_USER_ID = 'demo-user-main';
const DEMO_DEFAULT_EMAIL = 'alex@bezosstudy.demo';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

function getStartOfWeekMs(): number {
  const now = new Date();
  const day = now.getDay(); // 0 = Sun, 1 = Mon
  const diffToMonday = day === 0 ? 6 : day - 1;
  const start = new Date(now);
  start.setDate(now.getDate() - diffToMonday);
  start.setHours(0, 0, 0, 0);
  return start.getTime();
}

let seedPromise: Promise<void> | null = null;

export async function ensureDemoSeeded(): Promise<void> {
  if (seedPromise) return seedPromise;
  seedPromise = (async () => {
    const existingProfiles = readJson<Profile[]>(KEYS.PROFILES, []);
    if (existingProfiles.length > 0) return;

    const users: DemoUserRecord[] = [
      { id: DEMO_DEFAULT_USER_ID, email: DEMO_DEFAULT_EMAIL, password: 'demo-password' },
    ];
    const mainProfile: Profile = {
      id: DEMO_DEFAULT_USER_ID,
      email: DEMO_DEFAULT_EMAIL,
      name: 'Alex Rivera',
      school: 'State University',
      level: 'Undergraduate',
      avatar: 'indigo-owl',
      points: 680,
      streak_days: 3,
      last_active_date: getYesterdayIsoDate(), // Next quiz awards +20 daily streak & moves streak 3 -> 4!
      created_at: new Date(Date.now() - 10 * 86400000).toISOString(),
    };

    const profiles: Profile[] = [...SEED_PEERS.map((s) => s.profile), mainProfile];

    const seedResults: QuizResult[] = SEED_PEERS.map((peer, i) => ({
      id: `seed-qr-${i + 1}`,
      user_id: peer.profile.id,
      pdf_id: null,
      pdf_title: 'Weekly Study Challenge',
      correct_answers: Math.max(1, Math.round((peer.weekPoints - 70) / 10)),
      total_questions: 10,
      points_from_answers: Math.max(0, peer.weekPoints - 70),
      bonus_finish_points: 50,
      bonus_streak_points: 20,
      total_points: peer.weekPoints,
      completed_at: new Date(Date.now() - Math.min(i, 2) * 3600000).toISOString(),
    }));

    // Give main demo user a past quiz result from this week
    seedResults.push({
      id: 'seed-qr-main-1',
      user_id: DEMO_DEFAULT_USER_ID,
      pdf_id: 'demo-sample-pdf-1',
      pdf_title: SAMPLE_STUDY_TITLE,
      correct_answers: 8,
      total_questions: 10,
      points_from_answers: 80,
      bonus_finish_points: 50,
      bonus_streak_points: 20,
      total_points: 150,
      completed_at: new Date(Date.now() - 86400000).toISOString(),
    });

    const sampleQuiz = await generateQuizFromText(SAMPLE_STUDY_TEXT, {
      questionCount: 10,
      title: SAMPLE_STUDY_TITLE,
    });
    const samplePdf: PdfDocument = {
      id: 'demo-sample-pdf-1',
      user_id: DEMO_DEFAULT_USER_ID,
      title: SAMPLE_STUDY_TITLE,
      file_name: 'cellular-respiration-notes.pdf',
      storage_path: `${DEMO_DEFAULT_USER_ID}/sample-cellular-respiration-notes.pdf`,
      file_size: 428_000,
      page_count: 4,
      rights_confirmed: true,
      extracted_text: SAMPLE_STUDY_TEXT,
      summary_json: generateSummaryFromText(SAMPLE_STUDY_TEXT),
      flashcards_json: generateFlashcardsFromText(SAMPLE_STUDY_TEXT, 10),
      quiz_json: sampleQuiz,
      created_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    };

    writeJson(KEYS.USERS, users);
    writeJson(KEYS.PROFILES, profiles);
    writeJson(KEYS.RESULTS, seedResults);
    writeJson(KEYS.PDFS, [samplePdf]);
    writeJson<AuthUser>(KEYS.SESSION, {
      id: DEMO_DEFAULT_USER_ID,
      email: DEMO_DEFAULT_EMAIL,
    });
  })();
  return seedPromise;
}

export async function demoGetSession(): Promise<AuthUser | null> {
  await ensureDemoSeeded();
  return readJson<AuthUser | null>(KEYS.SESSION, null);
}

export async function demoSignUp(
  email: string,
  password: string,
  meta: { name: string; school: string; level: string; avatar: string },
): Promise<{ user: AuthUser; profile: Profile }> {
  await ensureDemoSeeded();
  const normalizedEmail = email.trim().toLowerCase();
  const users = readJson<DemoUserRecord[]>(KEYS.USERS, []);

  if (users.some((u) => u.email === normalizedEmail)) {
    throw new Error('An account with this email already exists in Demo Mode.');
  }

  const id = `demo-user-${crypto.randomUUID().slice(0, 8)}`;
  const user: AuthUser = { id, email: normalizedEmail };
  users.push({ id, email: normalizedEmail, password });
  writeJson(KEYS.USERS, users);

  const profile: Profile = {
    id,
    email: normalizedEmail,
    name: meta.name.trim() || normalizedEmail.split('@')[0],
    school: meta.school.trim(),
    level: meta.level || 'Undergraduate',
    avatar: meta.avatar || 'indigo-owl',
    points: 0,
    streak_days: 0,
    last_active_date: null,
    created_at: new Date().toISOString(),
  };

  const profiles = readJson<Profile[]>(KEYS.PROFILES, []);
  profiles.push(profile);
  writeJson(KEYS.PROFILES, profiles);
  writeJson(KEYS.SESSION, user);

  return { user, profile };
}

export async function demoSignIn(email: string, password: string): Promise<AuthUser> {
  await ensureDemoSeeded();
  const normalizedEmail = email.trim().toLowerCase();
  const users = readJson<DemoUserRecord[]>(KEYS.USERS, []);
  const found = users.find((u) => u.email === normalizedEmail);

  if (!found) {
    throw new Error(
      `No demo account found for ${normalizedEmail}. Try signing up, or use ${DEMO_DEFAULT_EMAIL}.`,
    );
  }
  if (found.email !== DEMO_DEFAULT_EMAIL && found.password !== password) {
    throw new Error('Incorrect password. Please try again.');
  }

  const session: AuthUser = { id: found.id, email: found.email };
  writeJson(KEYS.SESSION, session);
  return session;
}

export async function demoSignOut(): Promise<void> {
  await ensureDemoSeeded();
  localStorage.removeItem(KEYS.SESSION);
}

export async function demoGetProfile(userId: string): Promise<Profile | null> {
  await ensureDemoSeeded();
  const profiles = readJson<Profile[]>(KEYS.PROFILES, []);
  return profiles.find((p) => p.id === userId) ?? null;
}

export async function demoUpdateProfile(
  userId: string,
  updates: Pick<Profile, 'name' | 'school' | 'level' | 'avatar'>,
): Promise<Profile> {
  await ensureDemoSeeded();
  const profiles = readJson<Profile[]>(KEYS.PROFILES, []);
  const idx = profiles.findIndex((p) => p.id === userId);
  if (idx === -1) throw new Error('Profile not found.');

  const updated: Profile = {
    ...profiles[idx],
    name: updates.name.trim(),
    school: updates.school.trim(),
    level: updates.level,
    avatar: updates.avatar,
    updated_at: new Date().toISOString(),
  };

  profiles[idx] = updated;
  writeJson(KEYS.PROFILES, profiles);
  return updated;
}

export async function demoListPdfs(userId: string): Promise<PdfDocument[]> {
  await ensureDemoSeeded();
  const pdfs = readJson<PdfDocument[]>(KEYS.PDFS, []);
  return pdfs
    .filter((p) => p.user_id === userId)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export async function demoGetPdfById(pdfId: string, userId: string): Promise<PdfDocument | null> {
  await ensureDemoSeeded();
  const pdfs = readJson<PdfDocument[]>(KEYS.PDFS, []);
  return pdfs.find((p) => p.id === pdfId && p.user_id === userId) ?? null;
}

export async function demoSavePdf(
  doc: Omit<PdfDocument, 'id' | 'created_at'>,
  file?: File,
): Promise<PdfDocument> {
  await ensureDemoSeeded();
  const id = `demo-pdf-${crypto.randomUUID().slice(0, 8)}`;
  const created: PdfDocument = {
    ...doc,
    id,
    created_at: new Date().toISOString(),
    demo_blob_key: file ? id : undefined,
  };

  if (file) {
    const objectUrl = URL.createObjectURL(file);
    runtimeBlobUrls.set(id, objectUrl);
  }

  const pdfs = readJson<PdfDocument[]>(KEYS.PDFS, []);
  pdfs.unshift(created);
  writeJson(KEYS.PDFS, pdfs);
  return created;
}

export function demoGetPdfBlobUrl(pdf: PdfDocument): string | null {
  if (pdf.demo_blob_key && runtimeBlobUrls.has(pdf.demo_blob_key)) {
    return runtimeBlobUrls.get(pdf.demo_blob_key) ?? null;
  }
  return null;
}

export async function demoDeletePdf(pdfId: string, userId: string): Promise<void> {
  await ensureDemoSeeded();
  const pdfs = readJson<PdfDocument[]>(KEYS.PDFS, []);
  const target = pdfs.find((p) => p.id === pdfId && p.user_id === userId);
  if (target?.demo_blob_key) {
    const url = runtimeBlobUrls.get(target.demo_blob_key);
    if (url) URL.revokeObjectURL(url);
    runtimeBlobUrls.delete(target.demo_blob_key);
  }
  writeJson(
    KEYS.PDFS,
    pdfs.filter((p) => !(p.id === pdfId && p.user_id === userId)),
  );
}

export async function demoRecordQuizResult(params: {
  userId: string;
  pdfId: string | null;
  pdfTitle: string;
  correctAnswers: number;
  totalQuestions: number;
}): Promise<{ result: QuizResult; breakdown: PointsBreakdown; updatedProfile: Profile }> {
  await ensureDemoSeeded();
  const profiles = readJson<Profile[]>(KEYS.PROFILES, []);
  const idx = profiles.findIndex((p) => p.id === params.userId);
  if (idx === -1) throw new Error('Profile not found.');

  const current = profiles[idx];
  const streakUpdate = calculateStreakUpdate(current.streak_days, current.last_active_date);
  const pointsFromAnswers = params.correctAnswers * POINTS_RULES.CORRECT_ANSWER;
  const bonusFinishPoints = POINTS_RULES.FINISH_QUIZ;
  const totalPoints = pointsFromAnswers + bonusFinishPoints + streakUpdate.bonusStreakPoints;

  const updatedProfile: Profile = {
    ...current,
    points: current.points + totalPoints,
    streak_days: streakUpdate.newStreakDays,
    last_active_date: getTodayIsoDate(),
    updated_at: new Date().toISOString(),
  };
  profiles[idx] = updatedProfile;
  writeJson(KEYS.PROFILES, profiles);

  const result: QuizResult = {
    id: `demo-qr-${crypto.randomUUID().slice(0, 8)}`,
    user_id: params.userId,
    pdf_id: params.pdfId,
    pdf_title: params.pdfTitle,
    correct_answers: params.correctAnswers,
    total_questions: params.totalQuestions,
    points_from_answers: pointsFromAnswers,
    bonus_finish_points: bonusFinishPoints,
    bonus_streak_points: streakUpdate.bonusStreakPoints,
    total_points: totalPoints,
    completed_at: new Date().toISOString(),
  };

  const results = readJson<QuizResult[]>(KEYS.RESULTS, []);
  results.unshift(result);
  writeJson(KEYS.RESULTS, results);

  return {
    result,
    updatedProfile,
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

export async function demoListQuizResults(userId: string): Promise<QuizResult[]> {
  await ensureDemoSeeded();
  const results = readJson<QuizResult[]>(KEYS.RESULTS, []);
  return results
    .filter((r) => r.user_id === userId)
    .sort((a, b) => new Date(b.completed_at).getTime() - new Date(a.completed_at).getTime());
}

export async function demoGetLeaderboard(period: LeaderboardPeriod): Promise<LeaderboardEntry[]> {
  await ensureDemoSeeded();
  const profiles = readJson<Profile[]>(KEYS.PROFILES, []);
  const results = readJson<QuizResult[]>(KEYS.RESULTS, []);
  const weekStartMs = getStartOfWeekMs();

  const entries = profiles
    .map((profile) => {
      const points =
        period === 'week'
          ? results
              .filter(
                (r) =>
                  r.user_id === profile.id &&
                  new Date(r.completed_at).getTime() >= weekStartMs,
              )
              .reduce((sum, r) => sum + r.total_points, 0)
          : profile.points;

      return {
        user_id: profile.id,
        name: profile.name || 'Student',
        school: profile.school || 'Independent Learner',
        level: profile.level || 'Undergraduate',
        avatar: profile.avatar || 'indigo-owl',
        streak_days: profile.streak_days,
        points,
        rank: 0,
      };
    })
    .filter((e) => (period === 'week' ? e.points > 0 : true))
    .sort((a, b) => b.points - a.points || b.streak_days - a.streak_days || a.name.localeCompare(b.name));

  let currentRank = 0;
  let lastPoints: number | null = null;
  for (let i = 0; i < entries.length; i += 1) {
    if (lastPoints === null || entries[i].points !== lastPoints) {
      currentRank = i + 1;
      lastPoints = entries[i].points;
    }
    entries[i].rank = currentRank;
  }

  return entries;
}
