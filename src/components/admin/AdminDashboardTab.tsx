import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  FileText,
  Loader2,
  RefreshCw,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  fetchAdminDashboardStats,
  type AdminDashboardStats,
} from '../../lib/adminService';
import { formatBytes, formatRelativeDate } from '../../lib/constants';

export const AdminDashboardTab: React.FC = () => {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAdminDashboardStats();
      setStats(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load admin stats.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-16 text-sm text-[#94A3B8]">
        <Loader2 className="h-5 w-5 animate-spin text-[#14B8A6]" />
        Loading admin overview...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-500/40 bg-red-500/15 p-5 text-sm text-red-200 space-y-3">
        <div className="flex items-start gap-2.5">
          <AlertCircle className="h-5 w-5 shrink-0 text-red-400 mt-0.5" />
          <span>{error}</span>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-red-500/20 px-3.5 py-2 text-xs font-bold text-white hover:bg-red-500/30"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </button>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-white">Platform Overview</h2>
        <button
          type="button"
          onClick={() => void load()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#1E293B] px-3 py-1.5 text-xs font-semibold text-[#94A3B8] hover:text-white"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {/* 4 Summary Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-slate-800 bg-[#1E293B] p-4 sm:p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#94A3B8]">
            <Users className="h-4 w-4 text-[#14B8A6]" />
            Total Users
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-white">
            {stats.totalUsers}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#1E293B] p-4 sm:p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#94A3B8]">
            <FileText className="h-4 w-4 text-[#F59E0B]" />
            Total PDFs
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-white">
            {stats.totalPdfs}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#1E293B] p-4 sm:p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#94A3B8]">
            <BarChart3 className="h-4 w-4 text-[#14B8A6]" />
            Quizzes Taken
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-white">
            {stats.totalQuizzes}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#1E293B] p-4 sm:p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#94A3B8]">
            <TrendingUp className="h-4 w-4 text-[#F59E0B]" />
            Average Score
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-white">
            {stats.averageScorePct}%
          </p>
        </div>
      </div>

      {/* Recent Sign-ups & Recent Uploads */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-2xl border border-slate-800 bg-[#1E293B] p-5 space-y-3">
          <h3 className="text-sm font-bold text-white">Recent Sign-ups</h3>
          {stats.recentSignups.length === 0 ? (
            <p className="text-xs text-[#94A3B8]">No users found.</p>
          ) : (
            <ul className="space-y-2.5">
              {stats.recentSignups.map((u) => (
                <li
                  key={u.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-700/70 bg-[#0F172A] p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-white">
                      {u.name || 'Student'}
                    </p>
                    <p className="truncate text-xs text-[#94A3B8]">
                      {u.email || u.id} · {formatRelativeDate(u.created_at)}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      u.role === 'admin'
                        ? 'bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30'
                        : 'bg-[#14B8A6]/15 text-[#14B8A6] border border-[#14B8A6]/30'
                    }`}
                  >
                    {u.role || 'student'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#1E293B] p-5 space-y-3">
          <h3 className="text-sm font-bold text-white">Recent PDF Uploads</h3>
          {stats.recentUploads.length === 0 ? (
            <p className="text-xs text-[#94A3B8]">No PDFs uploaded yet.</p>
          ) : (
            <ul className="space-y-2.5">
              {stats.recentUploads.map((pdf) => (
                <li
                  key={pdf.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-700/70 bg-[#0F172A] p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-white">{pdf.title}</p>
                    <p className="truncate text-xs text-[#94A3B8]">
                      {pdf.owner_name} · {formatBytes(pdf.file_size)} ·{' '}
                      {formatRelativeDate(pdf.created_at)}
                    </p>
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
