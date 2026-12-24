import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ExternalLink,
  Loader2,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import {
  adminDeletePdf,
  listAllPdfs,
  type AdminPdfRow,
} from '../../lib/adminService';
import { formatBytes, formatRelativeDate } from '../../lib/constants';
import { getPdfOpenUrl } from '../../lib/dataService';

export const AdminPdfsTab: React.FC = () => {
  const [pdfs, setPdfs] = useState<AdminPdfRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<AdminPdfRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listAllPdfs();
      setPdfs(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load PDFs.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleOpen = async (pdf: AdminPdfRow) => {
    setError(null);
    setOpeningId(pdf.id);
    try {
      const url = await getPdfOpenUrl(pdf);
      if (!url) throw new Error('Could not generate download link.');
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to open PDF.');
    } finally {
      setOpeningId(null);
    }
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    setError(null);
    try {
      await adminDeletePdf(pendingDelete);
      setPdfs((prev) => prev.filter((p) => p.id !== pendingDelete.id));
      setPendingDelete(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete PDF.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-white">All Uploaded PDFs ({pdfs.length})</h2>
        <button
          type="button"
          onClick={() => void load()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#1E293B] px-3 py-1.5 text-xs font-semibold text-[#94A3B8] hover:text-white"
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
          Loading all PDFs...
        </div>
      ) : pdfs.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-[#1E293B] p-8 text-center text-sm text-[#94A3B8]">
          No PDFs have been uploaded yet.
        </div>
      ) : (
        <div className="space-y-3">
          {pdfs.map((pdf) => (
            <div
              key={pdf.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-[#1E293B] p-4"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-white">{pdf.title}</p>
                <p className="mt-0.5 truncate text-xs text-[#94A3B8]">
                  Owner: <span className="text-slate-200">{pdf.owner_name}</span>
                  {pdf.owner_email ? ` (${pdf.owner_email})` : ''} · {formatBytes(pdf.file_size)} ·{' '}
                  {formatRelativeDate(pdf.created_at)}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={openingId === pdf.id}
                  onClick={() => void handleOpen(pdf)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#14B8A6]/15 border border-[#14B8A6]/30 px-3 py-2 text-xs font-bold text-[#14B8A6] hover:bg-[#14B8A6]/25 disabled:opacity-60"
                >
                  {openingId === pdf.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <ExternalLink className="h-3.5 w-3.5" />
                  )}
                  Open
                </button>
                <button
                  type="button"
                  onClick={() => setPendingDelete(pdf)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-bold text-red-300 hover:bg-red-500/20"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {pendingDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-[#1E293B] p-6 space-y-4">
            <h3 className="text-lg font-bold text-white">Delete PDF?</h3>
            <p className="text-sm text-[#94A3B8]">
              Permanently delete <span className="font-bold text-white">{pendingDelete.title}</span>{' '}
              owned by {pendingDelete.owner_name}?
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setPendingDelete(null)}
                className="flex-1 rounded-xl border border-slate-700 bg-[#0F172A] py-2.5 text-sm font-semibold text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void confirmDelete()}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-red-500 py-2.5 text-sm font-bold text-white disabled:opacity-60"
              >
                {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
