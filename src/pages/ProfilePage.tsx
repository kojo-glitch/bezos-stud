import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Flame,
  GraduationCap,
  Loader2,
  LogOut,
  Save,
  School,
  Trophy,
  User as UserIcon,
} from 'lucide-react';
import { Avatar } from '../components/Avatar';
import { useAuth } from '../context/AuthContext';
import { AVATAR_PRESETS, EDUCATION_LEVELS } from '../lib/constants';

export const ProfilePage: React.FC = () => {
  const { user, profile, profileError, updateProfile, refreshProfile, signOut } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [school, setSchool] = useState('');
  const [level, setLevel] = useState<string>(EDUCATION_LEVELS[0]);
  const [avatar, setAvatar] = useState<string>(AVATAR_PRESETS[0].id);
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    if (!profile) return;
    setName(profile.name || '');
    setSchool(profile.school || '');
    setLevel(profile.level || EDUCATION_LEVELS[0]);
    setAvatar(profile.avatar || AVATAR_PRESETS[0].id);
  }, [profile]);

  if (!user) return null;

  if (!profile) {
    return (
      <div className="mx-auto max-w-lg py-10">
        <div className="rounded-2xl border border-red-500/40 bg-[#1E293B] p-6 space-y-4">
          <div className="flex items-start gap-3 text-red-200">
            <AlertCircle className="h-5 w-5 shrink-0 text-red-400 mt-0.5" />
            <div>
              <h2 className="text-lg font-bold text-white">Could not load your profile</h2>
              <p className="mt-1 text-sm text-[#94A3B8]">
                {profileError || 'Your profile row could not be created or loaded yet.'}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => void refreshProfile()}
              className="rounded-xl bg-[#14B8A6] px-4 py-2 text-sm font-bold text-[#0F172A] hover:bg-[#0D9488]"
            >
              Retry
            </button>
            <button
              type="button"
              onClick={async () => {
                await signOut();
                navigate('/login', { replace: true });
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#0F172A] px-4 py-2 text-sm font-semibold text-white hover:border-red-400"
            >
              <LogOut className="h-4 w-4" />
              Log Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      await updateProfile({ name, school, level, avatar });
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

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await signOut();
      navigate('/login', { replace: true });
    } catch (err) {
      setMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to log out.',
      });
      setLoggingOut(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Your Profile
          </h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Manage your Bezos Study account details and study stats.
          </p>
        </div>

        <button
          type="button"
          disabled={loggingOut}
          onClick={handleLogout}
          className="inline-flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs font-bold text-red-300 hover:bg-red-500/20 transition disabled:opacity-60"
        >
          {loggingOut ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <LogOut className="h-4 w-4" />
          )}
          Log Out
        </button>
      </div>

      {/* Summary Card */}
      <div className="rounded-2xl border border-slate-800 bg-[#1E293B] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <Avatar avatar={avatar} name={name || profile.name} size="xl" />
            <div>
              <h2 className="text-xl font-bold text-white">{profile.name || 'Student'}</h2>
              <p className="text-sm text-[#94A3B8]">{user.email}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#14B8A6]/15 border border-[#14B8A6]/30 px-2.5 py-0.5 text-xs font-semibold text-[#14B8A6]">
                  <GraduationCap className="h-3.5 w-3.5" />
                  {profile.level}
                </span>
                {profile.school && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#0F172A] border border-slate-700 px-2.5 py-0.5 text-xs font-semibold text-slate-300">
                    <School className="h-3.5 w-3.5" />
                    {profile.school}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-[#14B8A6]/30 bg-[#14B8A6]/10 px-4 py-2.5 text-center">
              <div className="flex items-center justify-center gap-1 text-xs font-semibold text-[#14B8A6]">
                <Trophy className="h-3.5 w-3.5" />
                Points
              </div>
              <p className="mt-0.5 text-xl font-extrabold text-white">
                {profile.points.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-[#F59E0B]/30 bg-[#F59E0B]/10 px-4 py-2.5 text-center">
              <div className="flex items-center justify-center gap-1 text-xs font-semibold text-[#F59E0B]">
                <Flame className="h-3.5 w-3.5" />
                Streak
              </div>
              <p className="mt-0.5 text-xl font-extrabold text-white">
                {profile.streak_days}d
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Form */}
      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-slate-800 bg-[#1E293B] p-5 sm:p-6 space-y-5"
      >
        <h3 className="text-base font-bold text-white">Edit Profile Details</h3>

        {message && (
          <div
            role="status"
            className={`flex items-center gap-2 rounded-xl border p-3.5 text-sm ${
              message.type === 'ok'
                ? 'border-[#14B8A6]/40 bg-[#14B8A6]/15 text-[#5EEAD4]'
                : 'border-red-500/40 bg-red-500/15 text-red-200'
            }`}
          >
            {message.type === 'ok' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{message.text}</span>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-2">
            Avatar
          </label>
          <div className="flex flex-wrap gap-2.5">
            {AVATAR_PRESETS.map((preset) => {
              const selected = avatar === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setAvatar(preset.id)}
                  className={`flex flex-col items-center gap-1 rounded-xl border p-2 transition ${
                    selected
                      ? 'border-[#14B8A6] bg-[#14B8A6]/15'
                      : 'border-slate-700 bg-[#0F172A] hover:border-slate-500'
                  }`}
                >
                  <Avatar avatar={preset.id} name={preset.label} size="sm" />
                  <span className="text-[11px] font-semibold text-slate-300">
                    {preset.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Full name
            </label>
            <div className="relative">
              <UserIcon className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-[#0F172A] pl-10 pr-3.5 py-2.5 text-sm text-white focus:border-[#14B8A6] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              School
            </label>
            <div className="relative">
              <School className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={school}
                onChange={(e) => setSchool(e.target.value)}
                placeholder="e.g., Achimota School"
                className="w-full rounded-xl border border-slate-700 bg-[#0F172A] pl-10 pr-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#14B8A6] focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            Study level
          </label>
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            className="w-full sm:w-64 rounded-xl border border-slate-700 bg-[#0F172A] px-3.5 py-2.5 text-sm text-white focus:border-[#14B8A6] focus:outline-none"
          >
            {EDUCATION_LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/upload"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-[#0F172A] px-4 py-2.5 text-xs font-semibold text-white hover:border-[#14B8A6] transition"
          >
            <FileText className="h-4 w-4 text-[#F59E0B]" />
            Manage My PDFs
          </Link>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#14B8A6] px-5 py-2.5 text-sm font-bold text-[#0F172A] hover:bg-[#0D9488] transition disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};
