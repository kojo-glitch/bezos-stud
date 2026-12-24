import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  FileText,
  Loader2,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { AuthGate } from '../components/AuthGate';
import { useAuth } from '../context/AuthContext';
import {
  formatBytes,
  formatRelativeDate,
  MAX_PDF_SIZE_BYTES,
  MAX_PDF_SIZE_LABEL,
} from '../lib/constants';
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
  const { user, isDemoMode } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [pdfs, setPdfs] = useState<PdfDocument[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [dragging, setDragging] = useState(false);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [rightsConfirmed, setRightsConfirmed] = useState(false);

  const [processing, setProcessing] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [progressMsg, setProgressMsg] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const refreshPdfs = useCallback(async () => {
    if (!user) return;
    setLoadingList(true);
    try {
      const list = await listUserPdfs(user.id);
      setPdfs(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load your PDFs.');
    } finally {
      setLoadingList(false);
    }
  }, [user]);

  useEffect(() => {
    void refreshPdfs();
  }, [refreshPdfs]);

  if (!user) {
    return (
      <AuthGate
        title="Sign in to upload PDFs"
        description="PDF uploads are private to your account in Supabase Storage bucket 'pdfs'. Log in or create a free account to extract text and generate summaries, flashcards, and quizzes."
      />
    );
  }

  const validateAndSelectFile = (file: File) => {
    setError(null);
    setNotice(null);

    const isPdfMime = file.type === 'application/pdf';
    const isPdfExt = file.name.toLowerCase().endsWith('.pdf');
    if (!isPdfMime && !isPdfExt) {
      setError('Only PDF files (.pdf) are allowed.');
      return;
    }

    if (file.size > MAX_PDF_SIZE_BYTES) {
      setError(
        `This file is ${formatBytes(file.size)}. Maximum allowed size is ${MAX_PDF_SIZE_LABEL}.`,
      );
      return;
    }

    setSelectedFile(file);
    setTitle(file.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' '));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) validateAndSelectFile(file);
  };

  const handleUpload = async () => {
    setError(null);
    setNotice(null);

    if (!selectedFile) {
      setError('Please choose a PDF file to upload.');
      return;
    }

    if (!rightsConfirmed) {
      setError('You must tick "I have rights to upload this PDF." before uploading.');
      return;
    }

    setProcessing(true);
    setProgressPct(5);
    setProgressMsg('Preparing PDF...');

    try {
      // 1. Extract text directly in the browser with pdf.js
      const { text, pageCount } = await extractTextFromPdf(selectedFile, (pct, msg) => {
        setProgressPct(pct);
        setProgressMsg(msg);
      });

      // 2. Build summary, flashcards, and 10-question quiz
      setProgressPct(84);
      setProgressMsg('Generating summary & flashcards...');
      const summary = generateSummaryFromText(text);
      const flashcards = generateFlashcardsFromText(text, 10);

      setProgressPct(90);
      setProgressMsg('Generating 10-question quiz...');
      const quiz = await generateQuizFromText(text, {
        questionCount: 10,
        title: title.trim() || selectedFile.name,
      });

      // 3. Upload file to private Storage bucket "pdfs" and save row to DB
      setProgressPct(95);
      setProgressMsg(
        isDemoMode
          ? 'Saving to local demo storage...'
          : 'Uploading PDF to private Supabase Storage...',
      );

      const saved = await uploadAndSavePdf({
        userId: user.id,
        file: selectedFile,
        title,
        pageCount,
        rightsConfirmed,
        extractedText: text,
        summary,
        flashcards,
        quiz,
      });

      setProgressPct(100);
      setProgressMsg('All done!');
      setSelectedFile(null);
      setTitle('');
      setRightsConfirmed(false);
      if (fileInputRef.current) fileInputRef.current.value = '';

      setNotice(`"${saved.title}" is ready! Opening your study studio...`);
      await refreshPdfs();
      setTimeout(() => navigate(`/study/${saved.id}`), 500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF processing failed.');
    } finally {
      setProcessing(false);
    }
  };

  const handleOpen = async (pdf: PdfDocument) => {
    setError(null);
    try {
      const url = await getPdfOpenUrl(pdf);
      if (url) {
        window.open(url, '_blank', 'noopener,noreferrer');
      } else {
        // Sample demo PDFs don't have a raw binary blob persisted across reloads — open study view
        navigate(`/study/${pdf.id}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not open PDF.');
    }
  };

  const handleDelete = async (pdf: PdfDocument) => {
    if (!window.confirm(`Delete "${pdf.title}"? This removes both the file and study notes.`)) {
      return;
    }
    setDeletingId(pdf.id);
    setError(null);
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
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          Upload PDF
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Upload your own lecture notes or readings (PDF only, max {MAX_PDF_SIZE_LABEL}). Text is
          extracted right in your browser with pdf.js to create a summary, flashcards, and a
          10-question quiz.
        </p>
      </div>

      {/* Upload Card */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-card space-y-5">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => !processing && fileInputRef.current?.click()}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition ${
            dragging
              ? 'border-brand-500 bg-brand-50/70'
              : selectedFile
                ? 'border-emerald-300 bg-emerald-50/40'
                : 'border-slate-300 bg-slate-50/60 hover:border-brand-400 hover:bg-brand-50/30'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) validateAndSelectFile(f);
            }}
          />

          {selectedFile ? (
            <>
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                <FileText className="h-6 w-6" />
              </div>
              <p className="text-sm font-bold text-slate-900">{selectedFile.name}</p>
              <p className="mt-1 text-xs text-slate-500">
                {formatBytes(selectedFile.size)} · Click to choose a different PDF
              </p>
            </>
          ) : (
            <>
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-100 text-brand-700">
                <Upload className="h-6 w-6" />
              </div>
              <p className="text-sm font-bold text-slate-900">
                Drag and drop your PDF here, or click to browse
              </p>
              <p className="mt-1 text-xs text-slate-500">
                PDF only · Maximum file size {MAX_PDF_SIZE_LABEL} · Private to your account
              </p>
            </>
          )}
        </div>

        {/* Title Input */}
        {selectedFile && (
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Study pack title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Biology Chapter 4 — Cell Respiration"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>
        )}

        {/* Required Copyright / Rights Checkbox */}
        <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 transition hover:bg-slate-100/70">
          <input
            type="checkbox"
            checked={rightsConfirmed}
            onChange={(e) => setRightsConfirmed(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
          />
          <span className="text-sm font-medium text-slate-800 flex items-start gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0 text-brand-600 mt-0.5" />
            <span>
              <strong>I have rights to upload this PDF.</strong>
              <span className="block text-xs font-normal text-slate-500 mt-0.5">
                Confirm you own this document or have permission to store and study from it.
              </span>
            </span>
          </span>
        </label>

        {error && (
          <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {notice && (
          <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{notice}</span>
          </div>
        )}

        {/* Progress Bar */}
        {processing && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-brand-700">
              <span className="inline-flex items-center gap-1.5">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                {progressMsg}
              </span>
              <span>{progressPct}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-brand-600 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex items-center justify-end">
          <button
            type="button"
            disabled={!selectedFile || !rightsConfirmed || processing}
            onClick={handleUpload}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-45"
          >
            {processing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Processing PDF...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4" />
                Upload & Generate Study Pack
              </>
            )}
          </button>
        </div>
      </div>

      {/* My PDFs List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">My PDFs ({pdfs.length})</h2>
          <span className="text-xs font-medium text-slate-500">
            Stored privately in bucket <code className="font-mono text-slate-700">pdfs</code>
          </span>
        </div>

        {loadingList ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-brand-600" />
            Loading your library...
          </div>
        ) : pdfs.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-card">
            <FileText className="mx-auto mb-3 h-10 w-10 text-slate-300" />
            <p className="text-sm font-semibold text-slate-700">No PDFs uploaded yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Drop a PDF above to generate your first summary, flashcard deck, and 10-question quiz.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pdfs.map((pdf) => (
              <div
                key={pdf.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-card transition hover:shadow-card-hover"
              >
                <div>
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-base font-bold text-slate-900">
                        {pdf.title}
                      </h3>
                      <p className="truncate text-xs text-slate-500">
                        {pdf.file_name} · {formatBytes(pdf.file_size)} · {pdf.page_count} page
                        {pdf.page_count === 1 ? '' : 's'}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-slate-600">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5">
                      {pdf.flashcards_json.length} flashcards
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5">
                      {pdf.quiz_json.length} quiz Qs
                    </span>
                    <span className="text-slate-400 font-normal">
                      {formatRelativeDate(pdf.created_at)}
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4">
                  <Link
                    to={`/study/${pdf.id}`}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-brand-700"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    Study
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleOpen(pdf)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                    title="Open PDF"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Open
                  </button>
                  <button
                    type="button"
                    disabled={deletingId === pdf.id}
                    onClick={() => handleDelete(pdf)}
                    className="inline-flex items-center justify-center rounded-xl border border-slate-200 p-2 text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40"
                    title="Delete PDF"
                    aria-label={`Delete ${pdf.title}`}
                  >
                    {deletingId === pdf.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
