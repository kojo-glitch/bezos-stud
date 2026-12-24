import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  FileText,
  Loader2,
  Trash2,
  Upload,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatBytes, formatRelativeDate, MAX_PDF_SIZE_BYTES } from '../lib/constants';
import {
  deleteUserPdf,
  getPdfOpenUrl,
  listUserPdfs,
  uploadAndSavePdf,
} from '../lib/dataService';
import { extractTextFromPdf } from '../lib/pdfExtractor';
import {
  generateFlashcardsFromText,
  generateQuizFromText,
  generateSummaryFromText,
} from '../lib/studyGenerator';
import type { PdfDocument } from '../types';

export const UploadPage: React.FC = () => {
  const { user } = useAuth();

  const [pdfs, setPdfs] = useState<PdfDocument[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [listError, setListError] = useState<string | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [rightsConfirmed, setRightsConfirmed] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [progressMsg, setProgressMsg] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [openingId, setOpeningId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const refreshPdfs = useCallback(async () => {
    if (!user) return;
    setLoadingList(true);
    setListError(null);
    try {
      const docs = await listUserPdfs(user.id);
      setPdfs(docs);
    } catch (err) {
      setListError(
        err instanceof Error ? err.message : 'Failed to load your uploaded PDFs.',
      );
    } finally {
      setLoadingList(false);
    }
  }, [user]);

  useEffect(() => {
    void refreshPdfs();
  }, [refreshPdfs]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    setSuccess(null);
    const file = e.target.files?.[0] ?? null;
    if (!file) {
      setSelectedFile(null);
      return;
    }
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Please select a valid PDF file (.pdf).');
      setSelectedFile(null);
      return;
    }
    if (file.size > MAX_PDF_SIZE_BYTES) {
      setError('PDF must be 10 MB or smaller.');
      setSelectedFile(null);
      return;
    }
    setSelectedFile(file);
    if (!title.trim()) {
      setTitle(file.name.replace(/\.pdf$/i, ''));
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setError(null);
    setSuccess(null);

    if (!selectedFile) {
      setError('Please choose a PDF file to upload.');
      return;
    }
    if (!rightsConfirmed) {
      setError('Please confirm you have permission to upload this PDF.');
      return;
    }

    setUploading(true);
    try {
      setProgressMsg('Reading PDF pages...');
      let extractedText = '';
      let pageCount = 0;
      try {
        const extracted = await extractTextFromPdf(selectedFile);
        extractedText = extracted.text;
        pageCount = extracted.pageCount;
      } catch (extractErr) {
        console.error('[PDF Text Extraction Failed]', extractErr);
        extractedText = '';
        pageCount = 0;
      }

      setProgressMsg('Preparing study summary...');
      let summary = {
        overview: '',
        keyPoints: [] as string[],
        keywords: [] as { term: string; count: number }[],
        wordCount: 0,
        sentenceCount: 0,
        estimatedReadMinutes: 0,
      };
      let flashcards: Awaited<ReturnType<typeof generateFlashcardsFromText>> = [];
      let quiz: Awaited<ReturnType<typeof generateQuizFromText>> = [];

      if (extractedText.trim()) {
        try {
          summary = generateSummaryFromText(extractedText);
          flashcards = generateFlashcardsFromText(extractedText, 8);
          quiz = await generateQuizFromText(extractedText, {
            questionCount: 10,
            title: title.trim() || selectedFile.name,
          });
        } catch (genErr) {
          console.error('[PDF Study Generation Failed]', genErr);
        }
      }

      setProgressMsg('Uploading PDF to your account...');
      const saved = await uploadAndSavePdf({
        userId: user.id,
        file: selectedFile,
        title: title.trim() || selectedFile.name.replace(/\.pdf$/i, ''),
        pageCount,
        rightsConfirmed,
        extractedText,
        summary,
        flashcards,
        quiz,
      });

      setPdfs((prev) => [saved, ...prev]);
      setSelectedFile(null);
      setTitle('');
      setSuccess(`"${saved.title}" uploaded and saved to your account.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF upload failed.');
    } finally {
      setUploading(false);
      setProgressMsg('');
    }
  };

  const handleOpen = async (pdf: PdfDocument) => {
    setError(null);
    setOpeningId(pdf.id);
    try {
      const url = await getPdfOpenUrl(pdf);
      if (!url) throw new Error('Could not generate a download link for this PDF.');
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to open PDF.');
    } finally {
      setOpeningId(null);
    }
  };

  const handleDelete = async (pdf: PdfDocument) => {
    if (!user) return;
    setError(null);
    setDeletingId(pdf.id);
    try {
      await deleteUserPdf(pdf, user.id);
      setPdfs((prev) => prev.filter((item) => item.id !== pdf.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete PDF.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
          My Study PDFs
        </h1>
        <p className="mt-1 text-sm text-[#94A3B8]">
          Upload your lecture notes or past questions (max 10 MB) to save them privately in your account.
        </p>
      </div>

      {/* Alerts */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/15 p-4 text-sm text-red-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-[#14B8A6]/40 bg-[#14B8A6]/15 p-4 text-sm text-[#5EEAD4]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#14B8A6] mt-0.5" />
          <span>{success}</span>
        </div>
      )}

      {/* Upload Form */}
      <form
        onSubmit={handleUpload}
        className="rounded-2xl border border-slate-800 bg-[#1E293B] p-5 sm:p-6 space-y-4"
      >
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <Upload className="h-4 w-4 text-[#14B8A6]" />
          Upload a PDF
        </h2>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            PDF Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., BECE Integrated Science Past Questions"
            className="w-full rounded-xl border border-slate-700 bg-[#0F172A] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#14B8A6] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            Select PDF File (max 10 MB)
          </label>
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-700 bg-[#0F172A] p-6 text-center transition hover:border-[#14B8A6]">
            <FileText className="h-8 w-8 text-[#14B8A6] mb-2" />
            <span className="text-sm font-semibold text-white">
              {selectedFile ? selectedFile.name : 'Tap to choose a PDF file'}
            </span>
            <span className="mt-1 text-xs text-[#94A3B8]">
              {selectedFile ? formatBytes(selectedFile.size) : 'Only .pdf files up to 10 MB'}
            </span>
            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        </div>

        <label className="flex items-start gap-2.5 text-xs text-[#94A3B8] cursor-pointer">
          <input
            type="checkbox"
            checked={rightsConfirmed}
            onChange={(e) => setRightsConfirmed(e.target.checked)}
            className="mt-0.5 rounded border-slate-600 bg-[#0F172A] text-[#14B8A6] focus:ring-[#14B8A6]"
          />
          <span>I confirm this PDF is my personal study material or I have permission to store it.</span>
        </label>

        <button
          type="submit"
          disabled={uploading || !selectedFile}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#14B8A6] py-3 px-4 text-sm font-bold text-[#0F172A] transition hover:bg-[#0D9488] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {uploading && <Loader2 className="h-4 w-4 animate-spin" />}
          {uploading ? progressMsg || 'Uploading...' : 'Save PDF to Account'}
        </button>
      </form>

      {/* Saved PDFs List */}
      <section className="rounded-2xl border border-slate-800 bg-[#1E293B] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white">
            Saved PDFs ({pdfs.length})
          </h2>
          <button
            type="button"
            onClick={() => void refreshPdfs()}
            className="text-xs font-semibold text-[#14B8A6] hover:underline"
          >
            Refresh
          </button>
        </div>

        {listError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/15 p-3.5 text-sm text-red-200"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
            <span>{listError}</span>
          </div>
        )}

        {loadingList ? (
          <div className="flex items-center justify-center gap-2 py-8 text-sm text-[#94A3B8]">
            <Loader2 className="h-4 w-4 animate-spin text-[#14B8A6]" />
            Loading your PDFs...
          </div>
        ) : pdfs.length === 0 ? (
          <div className="rounded-xl border border-slate-700/70 bg-[#0F172A] p-6 text-center text-sm text-[#94A3B8]">
            No PDFs uploaded yet. Upload your first study document above.
          </div>
        ) : (
          <ul className="space-y-3">
            {pdfs.map((pdf) => (
              <li
                key={pdf.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-700/80 bg-[#0F172A] p-4"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-white">{pdf.title}</p>
                  <p className="mt-0.5 text-xs text-[#94A3B8]">
                    {pdf.file_name} · {formatBytes(pdf.file_size)} ·{' '}
                    {formatRelativeDate(pdf.created_at)}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    to={`/study/${pdf.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#1E293B] px-3 py-1.5 text-xs font-semibold text-white hover:border-[#14B8A6] transition"
                  >
                    <BookOpen className="h-3.5 w-3.5 text-[#14B8A6]" />
                    Study
                  </Link>
                  <button
                    type="button"
                    disabled={openingId === pdf.id}
                    onClick={() => void handleOpen(pdf)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#14B8A6]/15 border border-[#14B8A6]/30 px-3 py-1.5 text-xs font-semibold text-[#14B8A6] hover:bg-[#14B8A6]/25 transition disabled:opacity-60"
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
                    disabled={deletingId === pdf.id}
                    onClick={() => void handleDelete(pdf)}
                    aria-label={`Delete ${pdf.title}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-1.5 text-xs font-semibold text-red-300 hover:bg-red-500/20 transition disabled:opacity-60"
                  >
                    {deletingId === pdf.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};
