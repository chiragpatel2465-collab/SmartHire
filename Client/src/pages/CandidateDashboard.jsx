import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../api/axios';
import {
  FileText,
  UploadCloud,
  Briefcase,
  Clock,
  CheckCircle,
  XCircle,
  ChevronRight,
  Loader2,
  AlertCircle,
  Building
} from 'lucide-react';

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } }
};

export const CandidateDashboard = () => {
  const navigate = useNavigate();

  const [data, setData] = useState({
    resume: null,
    jobs: [],
    applications: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [resumeRes, jobsRes, applicationsRes] = await Promise.all([
          api.get('/resume/me').catch(() => ({ data: null })),
          api.get('/job').catch(() => ({ data: [] })),
          api.get('/applications/my').catch(() => ({ data: [] }))
        ]);
        setData({
          resume: resumeRes.data ?? null,
          jobs: Array.isArray(jobsRes.data) ? jobsRes.data : (jobsRes.data?.jobs || []),
          applications: Array.isArray(applicationsRes.data) ? applicationsRes.data : (applicationsRes.data?.applications || [])
        });
      } catch (err) {
        setError('Failed to load dashboard data. Please refresh the page.');
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const getStatusConfig = (status) => {
    const s = status?.toLowerCase() || 'pending';
    switch (s) {
      case 'accepted': return { color: 'text-emerald-400', bg: 'bg-emerald-400/10', icon: CheckCircle };
      case 'rejected': return { color: 'text-rose-400', bg: 'bg-rose-400/10', icon: XCircle };
      case 'reviewed': return { color: 'text-indigo-400', bg: 'bg-indigo-400/10', icon: FileText };
      default: return { color: 'text-amber-400', bg: 'bg-amber-400/10', icon: Clock };
    }
  };

  if (loading) {
    return (
      <div className="w-full min-h-[60vh] flex flex-col items-center justify-center text-indigo-400 gap-4 px-4">
        <Loader2 className="w-8 h-8 animate-spin" />
        <p className="text-sm text-slate-400 animate-pulse text-center">Loading your dashboard...</p>
      </div>
    );
  }

  return (
    /* Mobile-first: px-4 base, scale up with sm/md/lg */
    <div className="relative w-full max-w-6xl mx-auto px-4 py-6 sm:px-6 sm:py-8 lg:px-8 pb-safe">

      {/* Background Ambient Glows — scaled down on mobile */}
      <div className="absolute top-0 left-0 w-64 h-64 sm:w-96 sm:h-96 bg-indigo-500/10 rounded-full blur-[80px] sm:blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-64 h-64 sm:w-96 sm:h-96 bg-purple-500/10 rounded-full blur-[80px] sm:blur-[100px] pointer-events-none" />

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className="mb-6 sm:mb-8 relative z-10">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white leading-tight">
          Candidate Dashboard
        </h1>
        <p className="text-slate-400 mt-1.5 text-sm sm:text-base">
          Manage your resume, view applications, and find new opportunities.
        </p>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="mb-5 bg-rose-500/10 border border-rose-500/30 text-rose-300 px-4 py-3 rounded-xl flex items-start gap-3 text-sm relative z-10">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="relative z-10 flex flex-col lg:grid lg:grid-cols-3 gap-5 sm:gap-6"
      >

        {/* ── LEFT COLUMN (stacks first on mobile) ─────────────────────── */}
        <div className="lg:col-span-1 flex flex-col gap-5 sm:gap-6">

          {/* Resume Status Card */}
          <motion.div
            variants={cardVariants}
            className="backdrop-blur-xl bg-slate-900/60 border border-slate-700/50 rounded-2xl p-4 sm:p-6 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]"
          >
            <h2 className="text-base sm:text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-400 shrink-0" />
              Resume Profile
            </h2>

            {data.resume ? (
              <div className="space-y-3">
                <div className="p-3 bg-slate-950/40 border border-slate-800 rounded-xl flex items-start gap-3">
                  <div className="mt-0.5 bg-indigo-500/20 p-2 rounded-lg shrink-0">
                    <FileText className="w-4 h-4 text-indigo-400" />
                  </div>
                  <div className="overflow-hidden flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-200 truncate">
                      {data.resume.filename || 'My_Resume.pdf'}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Updated: {new Date(data.resume.updatedAt || Date.now()).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => navigate('/resume/upload')}
                  className="w-full py-2.5 px-4 rounded-xl border border-slate-700 text-sm font-medium text-slate-300 hover:bg-slate-800/50 active:bg-slate-800 transition-colors touch-manipulation"
                >
                  Update Resume
                </button>
              </div>
            ) : (
              <div className="text-center py-6 border-2 border-dashed border-slate-700 rounded-xl bg-slate-950/20">
                <UploadCloud className="w-8 h-8 text-slate-500 mx-auto mb-3" />
                <p className="text-sm text-slate-400 mb-4 px-3 leading-relaxed">
                  You haven't uploaded a resume yet. Stand out to recruiters by adding one.
                </p>
                <button
                  onClick={() => navigate('/resume/upload')}
                  className="bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-medium py-2.5 px-6 rounded-xl shadow-lg shadow-indigo-600/25 border border-indigo-500/30 text-sm transition-all touch-manipulation"
                >
                  Upload Resume
                </button>
              </div>
            )}
          </motion.div>

          {/* Recent Applications Card */}
          <motion.div
            variants={cardVariants}
            className="backdrop-blur-xl bg-slate-900/60 border border-slate-700/50 rounded-2xl p-4 sm:p-6 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base sm:text-lg font-semibold text-white flex items-center gap-2">
                <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-400 shrink-0" />
                Recent Applications
              </h2>
            </div>

            {data.applications.length > 0 ? (
              <div className="space-y-2.5">
                {data.applications.slice(0, 4).map((app) => {
                  const StatusIcon = getStatusConfig(app.status).icon;
                  return (
                    <div
                      key={app._id}
                      className="p-3 bg-slate-950/40 border border-slate-800 rounded-xl transition-colors hover:border-slate-700 active:border-slate-600"
                    >
                      <div className="flex justify-between items-start gap-2 mb-1">
                        <h3 className="text-sm font-medium text-slate-200 truncate flex-1 min-w-0">
                          {app.job?.title || 'Unknown Role'}
                        </h3>
                        <span className={`shrink-0 flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider ${getStatusConfig(app.status).bg} ${getStatusConfig(app.status).color}`}>
                          <StatusIcon className="w-3 h-3" />
                          {app.status || 'Pending'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 truncate">
                        {app.job?.company || 'Company Confidential'}
                      </p>
                    </div>
                  );
                })}
                {data.applications.length > 4 && (
                  <button
                    onClick={() => navigate('/applications')}
                    className="w-full text-xs text-indigo-400 hover:text-indigo-300 py-2.5 font-medium flex items-center justify-center gap-1 transition-colors touch-manipulation"
                  >
                    View all applications <ChevronRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-slate-500 bg-slate-950/20 rounded-xl border border-slate-800/50">
                <p className="text-sm">No applications yet.</p>
                <p className="text-xs mt-1 text-slate-600">Apply to a job below to get started.</p>
              </div>
            )}
          </motion.div>
        </div>

        {/* ── RIGHT COLUMN: Jobs — spans full width on mobile ──────────── */}
        <motion.div
          variants={cardVariants}
          className="lg:col-span-2 backdrop-blur-xl bg-slate-900/60 border border-slate-700/50 rounded-2xl p-4 sm:p-6 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] flex flex-col"
        >
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base sm:text-lg font-semibold text-white flex items-center gap-2">
              <Briefcase className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-400 shrink-0" />
              Recommended for You
            </h2>
            <span className="text-xs font-medium text-slate-400 bg-slate-800/50 px-2.5 py-1 rounded-lg border border-slate-700 shrink-0">
              {data.jobs.length} Openings
            </span>
          </div>

          {/* Scrollable job list — on mobile it just stacks naturally */}
          <div className="flex-1 space-y-3 lg:overflow-y-auto lg:max-h-140 lg:pr-1 custom-scrollbar">
            {data.jobs.length > 0 ? (
              data.jobs.map((job) => (
                <div
                  key={job._id}
                  className="group p-4 sm:p-5 bg-slate-950/40 border border-slate-800 rounded-xl hover:bg-slate-800/40 hover:border-indigo-500/30 active:border-indigo-500/40 transition-all"
                >
                  {/* Job Info */}
                  <div className="mb-4">
                    <h3 className="text-sm sm:text-base font-semibold text-slate-100 group-hover:text-indigo-300 transition-colors leading-snug">
                      {job.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-xs text-slate-400">
                      <span className="flex items-center gap-1.5">
                        <Building className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        {job.company || 'Confidential'}
                      </span>
                      <span className="w-1 h-1 bg-slate-700 rounded-full hidden sm:block" />
                      <span>Remote / On-site</span>
                    </div>
                    <p className="mt-2.5 text-xs sm:text-sm text-slate-400 line-clamp-2 leading-relaxed">
                      {job.description || 'No description provided for this role.'}
                    </p>
                  </div>

                  {/* CTA Buttons — full width on mobile, side-by-side on sm+ */}
                  <div className="flex flex-col xs:flex-row gap-2 sm:gap-2">
                    <button
                      onClick={() => { api.post('/applications', { jobId: job._id }); }}
                      className="flex-1 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-medium py-2.5 px-4 rounded-xl shadow-lg shadow-indigo-600/20 border border-indigo-500/30 text-sm transition-all text-center touch-manipulation"
                    >
                      Apply Now
                    </button>
                    <button
                      onClick={() => navigate(`/jobs/${job._id}`)}
                      className="flex-1 py-2.5 px-4 rounded-xl border border-slate-700 text-sm font-medium text-slate-300 hover:bg-slate-800 active:bg-slate-700/80 transition-colors text-center touch-manipulation"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-slate-500">
                <Briefcase className="w-10 h-10 mb-3 opacity-20" />
                <p className="text-sm font-medium">No open positions at the moment.</p>
                <p className="text-xs mt-1">Check back later for new opportunities.</p>
              </div>
            )}
          </div>
        </motion.div>

      </motion.div>
    </div>
  );
};

export default CandidateDashboard;