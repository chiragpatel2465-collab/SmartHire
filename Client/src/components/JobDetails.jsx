import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Briefcase,
  Building,
  MapPin,
  Calendar,
  CheckCircle,
  Loader2,
  AlertCircle,
  ArrowLeft,
  Clock,
  ChevronRight
} from 'lucide-react';
import api from '../api/axios';

export default function JobDetails() {
  const { id: jobId } = useParams();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [hasApplied, setHasApplied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [applying, setApplying] = useState(false);
  const [applySuccess, setApplySuccess] = useState(false);

  useEffect(() => {
    const fetchJobData = async () => {
      setLoading(true);
      setError('');
      try {
        const [jobRes, appsRes] = await Promise.all([
          api.get(`/job/${jobId}`),
          api.get('/applications/my'),
        ]);
        const fetchedJob = jobRes.data;
        setJob(fetchedJob);
        const userApplications = appsRes.data || [];
        const alreadyApplied = userApplications.some(
          (app) => app.job === jobId || app.job?._id === jobId
        );
        setHasApplied(alreadyApplied);
      } catch (err) {
        if (err.response?.status === 404) {
          setError('Job not found.');
        } else {
          setError('Failed to load job details. Please try again.');
        }
      } finally {
        setLoading(false);
      }
    };
    if (jobId) fetchJobData();
  }, [jobId]);

  const handleApply = async () => {
    setApplying(true);
    try {
      await api.post('/applications', { jobId });
      setHasApplied(true);
      setApplySuccess(true);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to apply. Please try again.');
    } finally {
      setApplying(false);
    }
  };

  // ── Loading State ──────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="w-full min-h-[60vh] flex flex-col items-center justify-center text-indigo-400 gap-4 px-4">
        <Loader2 className="w-8 h-8 animate-spin" />
        <p className="text-sm text-slate-400 animate-pulse text-center">Loading job details...</p>
      </div>
    );
  }

  // ── Error State ────────────────────────────────────────────────────────────
  if (error) {
    return (
      <div className="relative w-full max-w-lg mx-auto px-4 py-8">
        <div className="absolute top-0 left-1/4 w-48 h-48 bg-rose-500/10 rounded-full blur-[60px] pointer-events-none" />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="backdrop-blur-xl bg-slate-900/60 border border-rose-500/30 rounded-2xl p-6 sm:p-8 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] text-center"
        >
          <AlertCircle className="w-10 h-10 sm:w-12 sm:h-12 text-rose-400 mx-auto mb-4" />
          <h2 className="text-lg sm:text-xl font-bold text-white mb-2">Oops!</h2>
          <p className="text-slate-400 text-sm">{error}</p>
          <button
            onClick={() => navigate(-1)}
            className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-indigo-400 hover:text-indigo-300 transition-colors touch-manipulation"
          >
            <ArrowLeft className="w-4 h-4" /> Go Back
          </button>
        </motion.div>
      </div>
    );
  }

  if (!job) return null;

  return (
    /* Mobile-first: px-4 base, scale up */
    <div className="relative w-full max-w-4xl mx-auto px-4 py-6 sm:px-6 sm:py-8 lg:px-8 pb-safe">

      {/* Background Ambient Glows */}
      <div className="absolute top-0 left-0 w-64 h-64 sm:w-96 sm:h-96 bg-indigo-500/10 rounded-full blur-[80px] sm:blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-64 h-64 sm:w-96 sm:h-96 bg-purple-500/10 rounded-full blur-[80px] sm:blur-[100px] pointer-events-none" />

      {/* Back Button */}
      <motion.button
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={() => navigate(-1)}
        className="relative z-10 mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 hover:text-indigo-300 transition-colors touch-manipulation active:text-indigo-400 py-1"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </motion.button>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="relative z-10 space-y-4 sm:space-y-5"
      >

        {/* ── Header Card ───────────────────────────────────────────────── */}
        <div className="backdrop-blur-xl bg-slate-900/60 border border-slate-700/50 rounded-2xl p-4 sm:p-6 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">

          {/* Top row: icon + title + badge on mobile they stack, on md side-by-side */}
          <div className="flex items-start gap-3 sm:gap-4">
            {/* Icon */}
            <div className="shrink-0 w-11 h-11 sm:w-14 sm:h-14 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center">
              <Briefcase className="w-5 h-5 sm:w-7 sm:h-7 text-indigo-400" />
            </div>

            {/* Title block — takes remaining width */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight text-white leading-tight">
                  {job.title}
                </h1>
                {/* Status badge — shown inline next to title on mobile */}
                <div className="shrink-0 mt-0.5">
                  {hasApplied ? (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-400/10 border border-emerald-400/20 text-emerald-400 text-[10px] sm:text-xs font-semibold uppercase tracking-wider whitespace-nowrap">
                      <CheckCircle className="w-3 h-3" /> Applied
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-[10px] sm:text-xs font-semibold uppercase tracking-wider whitespace-nowrap">
                      <Clock className="w-3 h-3" /> Open
                    </span>
                  )}
                </div>
              </div>

              {/* Meta info — wraps gracefully on small screens */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-2 text-xs text-slate-400">
                {job.company && (
                  <span className="flex items-center gap-1.5">
                    <Building className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    {job.company}
                  </span>
                )}
                {job.location && (
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    {job.location}
                  </span>
                )}
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  {new Date(job.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ── Apply Success Banner ───────────────────────────────────────── */}
        {applySuccess && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="backdrop-blur-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 px-4 py-3 rounded-xl flex items-start gap-3 text-sm"
          >
            <CheckCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>Application submitted! The hiring team will review your profile.</span>
          </motion.div>
        )}

        {/* ── Description Card ──────────────────────────────────────────── */}
        <div className="backdrop-blur-xl bg-slate-900/60 border border-slate-700/50 rounded-2xl p-4 sm:p-6 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
          <h2 className="text-base sm:text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-400 shrink-0" />
            Job Description
          </h2>
          <div className="p-3 sm:p-4 bg-slate-950/40 border border-slate-800 rounded-xl">
            <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">
              {job.description || 'No description provided for this role.'}
            </p>
          </div>
          {job.location && (
            <div className="mt-4 flex items-center gap-2 text-sm text-slate-400">
              <MapPin className="w-4 h-4 text-indigo-400 shrink-0" />
              <span className="font-medium text-slate-300">Location:</span>
              <span>{job.location}</span>
            </div>
          )}
        </div>

        {/* ── Action Card ───────────────────────────────────────────────── */}
        {/*
          Mobile: stacked vertically (flex-col), button full-width
          sm+: side-by-side (flex-row), button auto width
        */}
        <div className="backdrop-blur-xl bg-slate-900/60 border border-slate-700/50 rounded-2xl p-4 sm:p-6 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-white">Interested in this role?</h3>
            <p className="text-sm text-slate-400 mt-1">
              {hasApplied
                ? 'You have already submitted your application.'
                : 'Submit your profile for review by the hiring team.'}
            </p>
          </div>

          {hasApplied ? (
            <span className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-slate-800/50 border border-slate-700 text-slate-400 font-medium text-sm cursor-not-allowed">
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              Already Applied
            </span>
          ) : (
            <button
              onClick={handleApply}
              disabled={applying}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-semibold text-sm shadow-lg shadow-indigo-600/25 border border-indigo-500/30 transition-all disabled:opacity-60 disabled:cursor-not-allowed touch-manipulation"
            >
              {applying ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Applying...
                </>
              ) : (
                'Apply Now'
              )}
            </button>
          )}
        </div>

      </motion.div>
    </div>
  );
}