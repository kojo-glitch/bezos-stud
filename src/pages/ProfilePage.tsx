import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Flame,
  GraduationCap,
  LogOut,
  Save,
  School,
  Trophy,
  User as UserIcon,
} from 'lucide-react';
import { AuthGate } from '../components/AuthGate';
import { Avatar } from '../components/Avatar';
import { useAuth } from '../context/AuthContext';
import { AVATAR_PRESETS, EDUCATION_LEVELS, formatRelativeDate } from '../lib/constants';
import { listUserQuizResults } from '../lib/dataService';
import type { QuizResult } from '../types';

export const ProfilePage: React.FC = () => {
  const { user, profile, updateProfile, signOut } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [school, setSchool] = useState('');
  const [level, setLevel] = useState<string>(EDUCATION_LEVELS[1]);
  const [avatar, setAvatar] = useState<string>(AVATAR_PRESETS[0].id);
  const [customAvatarUrl, setCustomAvatarUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [results, setResults] = useState<QuizResult[]>([]);

  useEffect(() => {
    if (!profile) return;
    setName(profile.name || '');
    setSchool(profile.school || '');
    setLevel(profile.level || EDUCATION_LEVELS[1]);
    setAvatar(profile.avatar || AVATAR_PRESETS[0].id);
    if (profile.avatar?.startsWith('http')) {
      setCustomAvatarUrl(profile.avatar);
    }
  }, [profile]);

  useEffect(() => {
    if (!user) return;
    listUserQuizResults(user.id)
      .then(setResults)
      .catch(() => setResults([]));
  }, [user]);

  if (!user || !profile) {
    return (
      <AuthGate
        title="Sign in to view your profile"
        description="Customize your name, school, study level, and avatar, and track your quiz history and streak."
      />
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const selectedAvatar = customAvatarUrl.trim() || avatar;
      await updateProfile({ name, school, level, avatar: selectedAvatar });
      setMessage({ type: 'ok', text: 'Profile updated successfully!' });
    } catch (err) {
      setMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to update profile.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          Your Profile
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage how you appear on the BezosStudy leaderboard and track your progress.
        </p>
      </div>

      {/* Header Summary Card */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <Avatar avatar={customAvatarUrl.trim() || avatar} name={name || profile.name} size="xl" />
            <div>
              <h2 className="text-xl font-bold text-slate-900">{profile.name || 'Student'}</h2>
              <p className="text-sm text-slate-500">{user.email}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
                  <GraduationCap className="h-3.5 w-3.5" />
                  {profile.level}
                </span>
                {profile.school && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                    <School className="h-3.5 w-3.5" />
                    {profile.school}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-2xl border border-brand-100 bg-brand-50 px-4 py-2.5 text-center">
              <div className="flex items-center justify-center gap-1 text-xs font-semibold text-brand-600">
                <Trophy className="h-3.5 w-3.5" />
                Points
              </div>
              <p className="mt-0.5 text-xl font-extrabold text-brand-800">
                {profile.points.toLocaleString()}
              </p>
            </div>
            <div className="rounded-2xl border border-amber-100 bg-amber-50 px-4 py-2.5 text-center">
              <div className="flex items-center justify-center gap-1 text-xs font-semibold text-amber-600">
                <Flame className="h-3.5 w-3.5" />
                Streak
              </div>
              <p className="mt-0.5 text-xl font-extrabold text-amber-800">
                {profile.streak_days}d
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Edit Form */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-2 rounded-3xl border border-slate-200 bg-white p-6 shadow-card space-y-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900">Edit Profile Details</h3>
            <button
              type="button"
              onClick={async () => {
                await signOut();
                navigate('/auth?mode=login');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              Log out
            </button>
          </div>

          {message && (
            <div
              className={`flex items-center gap-2 rounded-xl border p-3 text-sm ${
                message.type === 'ok'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-rose-200 bg-rose-50 text-rose-700'
              }`}
            >
              {message.type === 'ok' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" />
              )}
              {message.text}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Avatar preset
            </label>
            <div className="flex flex-wrap gap-2.5">
              {AVATAR_PRESETS.map((preset) => {
                const selected = !customAvatarUrl.trim() && avatar === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setAvatar(preset.id);
                      setCustomAvatarUrl('');
                    }}
                    className={`flex flex-col items-center gap-1 rounded-2xl border p-2 transition ${
                      selected
                        ? 'border-brand-500 bg-brand-50'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <Avatar avatar={preset.id} name={preset.label} size="sm" />
                    <span className="text-[11px] font-semibold text-slate-600">{preset.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Or paste a custom avatar image URL (optional)
            </label>
            <input
              type="url"
              value={customAvatarUrl}
              onChange={(e) => setCustomAvatarUrl(e.target.value)}
              placeholder="https://example.com/my-photo.jpg"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Full name
              </label>
              <div className="relative">
                <UserIcon className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 pl-10 pr-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                School / University
              </label>
              <div className="relative">
                <School className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={school}
                  onChange={(e) => setSchool(e.target.value)}
                  placeholder="Enter your school"
                  className="w-full rounded-xl border border-slate-200 pl-10 pr-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Study level
            </label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="w-full sm:w-64 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            >
              {EDUCATION_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </form>

        {/* Quiz History */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Recent Quiz Results</h3>
          {results.length === 0 ? (
            <p className="text-sm text-slate-500">
              Complete a PDF quiz to see your score history and point breakdowns here.
            </p>
          ) : (
            <ul className="space-y-3">
              {results.slice(0, 6).map((r) => (
                <li
                  key={r.id}
                  className="rounded-2xl border border-slate-100 bg-slate-50 p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900 line-clamp-1">
                      {r.pdf_title}
                    </p>
                    <span className="shrink-0 rounded-full bg-brand-50 px-2 py-0.5 text-xs font-bold text-brand-700">
                      +{r.total_points}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
                    <span>
                      {r.correct_answers}/{r.total_questions} correct
                    </span>
                    <span>{formatRelativeDate(r.completed_at)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
