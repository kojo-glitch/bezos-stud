import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Loader2,
  RefreshCw,
  Search,
  Shield,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { listAllProfiles, updateUserRole } from '../../lib/adminService';
import { formatRelativeDate } from '../../lib/constants';
import type { Profile, UserRole } from '../../types';

export const AdminUsersTab: React.FC = () => {
  const { user: currentUser, refreshProfile } = useAuth();
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const [selectedUser, setSelectedUser] = useState<Profile | null>(null);
  const [pendingRoleChange, setPendingRoleChange] = useState<{
    profile: Profile;
    nextRole: UserRole;
  } | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listAllProfiles();
      setUsers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        (u.name || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q) ||
        (u.school || '').toLowerCase().includes(q),
    );
  }, [users, search]);

  const confirmRoleChange = async () => {
    if (!pendingRoleChange) return;
    const { profile, nextRole } = pendingRoleChange;
    setUpdatingId(profile.id);
    setError(null);
    try {
      const updated = await updateUserRole(profile.id, nextRole);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      if (selectedUser?.id === updated.id) setSelectedUser(updated);
      if (currentUser?.id === updated.id) await refreshProfile();
      setPendingRoleChange(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update user role.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#94A3B8]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users by name, email, or school..."
            className="w-full rounded-xl border border-slate-700 bg-[#1E293B] pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-[#94A3B8] focus:border-[#14B8A6] focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={() => void load()}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-[#1E293B] px-4 py-2.5 text-xs font-semibold text-[#94A3B8] hover:text-white"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/15 p-3.5 text-sm text-red-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-14 text-sm text-[#94A3B8]">
          <Loader2 className="h-5 w-5 animate-spin text-[#14B8A6]" />
          Loading users...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-[#1E293B] p-8 text-center text-sm text-[#94A3B8]">
          No users match your search.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((u) => {
            const role: UserRole = u.role === 'admin' ? 'admin' : 'student';
            const nextRole: UserRole = role === 'admin' ? 'student' : 'admin';
            return (
              <div
                key={u.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-[#1E293B] p-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-bold text-white">
                      {u.name || 'Student'}
                    </p>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        role === 'admin'
                          ? 'bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30'
                          : 'bg-[#14B8A6]/15 text-[#14B8A6] border border-[#14B8A6]/30'
                      }`}
                    >
                      {role}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-[#94A3B8]">
                    {u.email || 'No email'} · {u.level} · {u.points} pts · Joined{' '}
                    {formatRelativeDate(u.created_at)}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setSelectedUser(u)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#0F172A] px-3 py-2 text-xs font-semibold text-white hover:border-[#14B8A6]"
                  >
                    <UserIcon className="h-3.5 w-3.5 text-[#14B8A6]" />
                    View
                  </button>
                  <button
                    type="button"
                    disabled={updatingId === u.id}
                    onClick={() => setPendingRoleChange({ profile: u, nextRole })}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-3 py-2 text-xs font-bold text-[#F59E0B] hover:bg-[#F59E0B]/20 disabled:opacity-60"
                  >
                    <Shield className="h-3.5 w-3.5" />
                    Make {nextRole}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* View Profile Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-[#1E293B] p-6 space-y-4">
            <h3 className="text-lg font-bold text-white">User Profile</h3>
            <div className="space-y-2 text-sm">
              <p className="text-[#94A3B8]">
                Name: <span className="font-semibold text-white">{selectedUser.name || '—'}</span>
              </p>
              <p className="text-[#94A3B8]">
                Email: <span className="font-semibold text-white">{selectedUser.email || '—'}</span>
              </p>
              <p className="text-[#94A3B8]">
                Role: <span className="font-semibold text-[#F59E0B]">{selectedUser.role || 'student'}</span>
              </p>
              <p className="text-[#94A3B8]">
                School: <span className="font-semibold text-white">{selectedUser.school || '—'}</span>
              </p>
              <p className="text-[#94A3B8]">
                Level: <span className="font-semibold text-white">{selectedUser.level}</span>
              </p>
              <p className="text-[#94A3B8]">
                Points / Streak:{' '}
                <span className="font-semibold text-white">
                  {selectedUser.points} pts · {selectedUser.streak_days}d
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedUser(null)}
              className="w-full rounded-xl bg-[#14B8A6] py-2.5 text-sm font-bold text-[#0F172A]"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Confirm Role Change Modal */}
      {pendingRoleChange && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-[#1E293B] p-6 space-y-4">
            <h3 className="text-lg font-bold text-white">Confirm Role Change</h3>
            <p className="text-sm text-[#94A3B8]">
              Change{' '}
              <span className="font-bold text-white">
                {pendingRoleChange.profile.name || pendingRoleChange.profile.email}
              </span>{' '}
              from{' '}
              <span className="font-semibold text-white">
                {pendingRoleChange.profile.role || 'student'}
              </span>{' '}
              to{' '}
              <span className="font-bold text-[#F59E0B]">{pendingRoleChange.nextRole}</span>?
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                disabled={Boolean(updatingId)}
                onClick={() => setPendingRoleChange(null)}
                className="flex-1 rounded-xl border border-slate-700 bg-[#0F172A] py-2.5 text-sm font-semibold text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={Boolean(updatingId)}
                onClick={() => void confirmRoleChange()}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#14B8A6] py-2.5 text-sm font-bold text-[#0F172A] disabled:opacity-60"
              >
                {updatingId && <Loader2 className="h-4 w-4 animate-spin" />}
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
