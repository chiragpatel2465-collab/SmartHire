import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UploadCloud,
  FileText,
  CheckCircle,
  AlertCircle,
  Loader2,
  RefreshCw,
  Trash2,
  Clock
} from 'lucide-react';
import api from '../api/axios';

export default function ResumeUpload() {
  const [existingResume, setExistingResume] = useState(null);
  const [fetchingExisting, setFetchingExisting] = useState(true);

  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [status, setStatus] = useState('idle'); // 'idle' | 'uploading' | 'success' | 'error'
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fileInputRef = useRef(null);

  const MAX_FILE_SIZE_MB = 5;
  const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

  useEffect(() => {
    const fetchExistingResume = async () => {
      try {
        const res = await api.get('/resume/me');
        if (res.data) setExistingResume(res.data);
      } catch (err) {
        if (err.response?.status !== 404) {
          console.error('Failed to fetch existing resume status:', err);
        }
      } finally {
        setFetchingExisting(false);
      }
    };
    fetchExistingResume();
  }, []);

  const validateAndSetFile = (selectedFile) => {
    setErrorMsg('');
    setSuccessMsg('');
    setStatus('idle');
    if (!selectedFile) { setFile(null); return; }

    const isPdfMime = selectedFile.type === 'application/pdf';
    const isPdfExtension = selectedFile.name.toLowerCase().endsWith('.pdf');

    if (!isPdfMime && !isPdfExtension) {
      setErrorMsg('Invalid file format. Please upload a PDF file.');
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    if (selectedFile.size > MAX_FILE_SIZE_BYTES) {
      setErrorMsg(`File size exceeds the ${MAX_FILE_SIZE_MB}MB limit.`);
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    setFile(selectedFile);
  };

  const handleFileChange = (e) => validateAndSetFile(e.target.files[0]);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.[0]) validateAndSetFile(e.dataTransfer.files[0]);
  };

  const handleDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = () => setIsDragging(false);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) { setErrorMsg('Please select a PDF file before uploading.'); return; }

    setStatus('uploading');
    setErrorMsg('');
    setSuccessMsg('');

    const formData = new FormData();
    formData.append("resume", file);

    try {
      const res = await api.post('/resume/upload', formData );
      setStatus('success');
      setSuccessMsg('Resume uploaded and AI embeddings generated successfully!');
      const updatedResume = res.data?.resume || res.data || {
        fileName: file.name,
        updatedAt: new Date().toISOString(),
      };
      setExistingResume(updatedResume);
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) {
      setStatus('error');
      setErrorMsg(err.response?.data?.message || 'Failed to upload resume. Please try again.');
    }
  };

  // ── Loading State ──────────────────────────────────────────────────────────
  if (fetchingExisting) {
    return (
      <div className="w-full min-h-[60vh] flex flex-col items-center justify-center text-indigo-400 gap-4 px-4">
        <Loader2 className="w-8 h-8 animate-spin" />
        <p className="text-sm text-slate-400 animate-pulse text-center">Checking your resume profile...</p>
      </div>
    );
  }

  return (
    /* Mobile-first: px-4 base, scale up */
    <div className="relative w-full max-w-2xl mx-auto px-4 py-6 sm:px-6 sm:py-8 pb-safe">

      {/* Background Ambient Glows */}
      <div className="absolute top-0 left-0 w-64 h-64 sm:w-80 sm:h-80 bg-indigo-500/10 rounded-full blur-[80px] sm:blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-64 h-64 sm:w-80 sm:h-80 bg-purple-500/10 rounded-full blur-[80px] sm:blur-[100px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="relative z-10 space-y-4 sm:space-y-5"
      >

        {/* ── Page Header ───────────────────────────────────────────────── */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white leading-tight">
            Manage Resume
          </h1>
          <p className="text-slate-400 mt-1.5 text-sm sm:text-base leading-relaxed">
            Upload your latest PDF resume to generate AI embeddings for instant job matching.
          </p>
        </div>

        {/* ── Existing Resume Banner ────────────────────────────────────── */}
        <AnimatePresence>
          {existingResume && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="backdrop-blur-xl bg-slate-900/60 border border-amber-500/30 rounded-2xl p-4 sm:p-5 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]"
            >
              <div className="flex items-start gap-3">
                <div className="shrink-0 mt-0.5 bg-amber-500/20 p-2 rounded-lg border border-amber-500/20">
                  <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <p className="text-sm font-semibold text-slate-200">
                      Active Resume:{' '}
                      <span className="font-normal text-slate-300">
                        {existingResume.fileName || existingResume.originalName || 'Uploaded Resume.pdf'}
                      </span>
                    </p>
                    {existingResume.updatedAt && (
                      <span className="shrink-0 flex items-center gap-1 text-xs text-amber-400/80 whitespace-nowrap">
                        <Clock className="w-3 h-3" />
                        {new Date(existingResume.updatedAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                    ⚠️ Uploading a new file will overwrite your existing resume and regenerate vector embeddings.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Notification Banners ──────────────────────────────────────── */}
        <AnimatePresence mode="wait">
          {errorMsg && (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="backdrop-blur-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 px-4 py-3 rounded-xl flex items-start gap-3 text-sm"
            >
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </motion.div>
          )}
          {successMsg && (
            <motion.div
              key="success"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="backdrop-blur-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 px-4 py-3 rounded-xl flex items-start gap-3 text-sm"
            >
              <CheckCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Upload Form Card ──────────────────────────────────────────── */}
        <form
          onSubmit={handleUpload}
          className="backdrop-blur-xl bg-slate-900/60 border border-slate-700/50 rounded-2xl p-4 sm:p-6 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]"
        >

          {/* Drop Zone
              - Reduced padding on mobile (p-6) vs desktop (p-10)
              - touch-manipulation to prevent 300ms delay
              - Drag-and-drop states preserved for desktop; tap-to-browse on mobile */}
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => fileInputRef.current?.click()}
            className={`
              relative border-2 border-dashed rounded-xl
              p-6 sm:p-10
              flex flex-col items-center justify-center gap-3 sm:gap-4
              text-center cursor-pointer touch-manipulation
              transition-all duration-200
              ${isDragging
                ? 'border-indigo-500/70 bg-indigo-500/10 shadow-[0_0_30px_0_rgba(99,102,241,0.15)]'
                : file
                  ? 'border-emerald-500/50 bg-emerald-500/5'
                  : 'border-slate-700 bg-slate-950/30 hover:border-indigo-500/50 hover:bg-indigo-500/5 active:border-indigo-500/60'
              }
            `}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              onChange={handleFileChange}
            />

            {/* Icon */}
            <div className={`
              w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center transition-all
              ${file
                ? 'bg-emerald-500/20 border border-emerald-500/30'
                : isDragging
                  ? 'bg-indigo-500/30 border border-indigo-500/40'
                  : 'bg-slate-800/60 border border-slate-700'
              }
            `}>
              {file
                ? <FileText className="w-7 h-7 sm:w-8 sm:h-8 text-emerald-400" />
                : <UploadCloud className={`w-7 h-7 sm:w-8 sm:h-8 transition-colors ${isDragging ? 'text-indigo-400' : 'text-slate-500'}`} />
              }
            </div>

            {/* Text */}
            {file ? (
              <div className="space-y-1 w-full max-w-65 sm:max-w-xs mx-auto">
                <p className="text-sm font-semibold text-emerald-300">File Ready to Upload</p>
                <p className="text-xs text-slate-400 truncate">{file.name}</p>
                <p className="text-xs text-slate-500">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
              </div>
            ) : (
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-300">
                  {/* Contextual prompt: drag hint on desktop, tap hint on mobile */}
                  <span className="hidden sm:inline">
                    Drag & drop your PDF here, or{' '}
                    <span className="text-indigo-400 font-semibold underline underline-offset-2">browse</span>
                  </span>
                  <span className="sm:hidden text-indigo-400 font-semibold">
                    Tap to browse your PDF
                  </span>
                </p>
                <p className="text-xs text-slate-500">PDF only · Max {MAX_FILE_SIZE_MB}MB</p>
              </div>
            )}

            {isDragging && (
              <div className="absolute inset-0 rounded-xl bg-indigo-500/5 border-2 border-indigo-500/70 pointer-events-none" />
            )}
          </div>

          {/* ── Action Buttons ───────────────────────────────────────────── */}
          {/*
            Mobile: both buttons full-width stacked
            sm+: Clear left, Upload right
          */}
          <div className="mt-4 sm:mt-6 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">

            {/* Clear Button (only when file selected) */}
            <AnimatePresence>
              {file && (
                <motion.button
                  type="button"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setFile(null);
                    setErrorMsg('');
                    setSuccessMsg('');
                    setStatus('idle');
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-700 text-sm font-medium text-slate-400 hover:text-rose-400 hover:border-rose-500/40 hover:bg-rose-500/5 active:bg-rose-500/10 transition-all touch-manipulation"
                >
                  <Trash2 className="w-4 h-4" />
                  Clear Selection
                </motion.button>
              )}
            </AnimatePresence>

            {/* Submit Button — always full-width on mobile */}
            <button
              type="submit"
              disabled={!file || status === 'uploading'}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-semibold text-sm shadow-lg shadow-indigo-600/25 border border-indigo-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed touch-manipulation"
            >
              {status === 'uploading' ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Processing & Embedding...
                </>
              ) : existingResume ? (
                <>
                  <RefreshCw className="w-4 h-4" />
                  Replace Resume
                </>
              ) : (
                <>
                  <UploadCloud className="w-4 h-4" />
                  Upload Resume
                </>
              )}
            </button>
          </div>
        </form>

        {/* ── Tips Card ─────────────────────────────────────────────────── */}
        <div className="backdrop-blur-xl bg-slate-900/40 border border-slate-800/60 rounded-2xl p-4 sm:p-5">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-3">
            Tips for best results
          </p>
          <ul className="space-y-2.5 sm:space-y-2">
            {[
              'Use a clean, ATS-friendly single-column layout',
              'Include quantifiable achievements (e.g. increased revenue by 30%)',
              'Keep your resume to 1–2 pages with clear section headings',
              'Tailor keywords to match the job descriptions you are targeting',
            ].map((tip) => (
              <li key={tip} className="flex items-start gap-2.5 text-xs text-slate-400 leading-relaxed">
                <CheckCircle className="w-3.5 h-3.5 shrink-0 text-indigo-400 mt-0.5" />
                {tip}
              </li>
            ))}
          </ul>
        </div>

      </motion.div>
    </div>
  );
}