import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext.jsx";
import {
  Briefcase,
  Users,
  ChevronDown,
  Loader2,
  AlertCircle,
  Trash2,
  Plus,
  CheckCircle,
  Clock,
  XCircle,
  FileText,
  Star,
  RefreshCw,
  MailOpen,
} from "lucide-react";
import api from "../api/axios.js";

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
};

// FIX (Issue 5): navigation now uses useNavigate(), same pattern as your
// other pages, instead of requiring a prop callback that's easy to forget
// to pass when mounting this component in your router.
export default function RecruiterDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [expandedJobId, setExpandedJobId] = useState(null);
  const [applicantsMap, setApplicantsMap] = useState({});
  const [loadingApplicants, setLoadingApplicants] = useState({});
  const [updatingStatusId, setUpdatingStatusId] = useState(null);

  useEffect(() => {
    fetchRecruiterJobs();
  }, []);

  const fetchRecruiterJobs = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/job");
      const jobList = Array.isArray(res.data) ? res.data : res.data.jobs || [];
      setJobs(jobList);

      // FIX (Issue 1): fetch applicants for every job right away, not only
      // when a recruiter expands it. Without this, "Loaded Applicants" and
      // "Actions Needed" at the top only counted whatever happened to already
      // be expanded — usually zero on a fresh page load. Now every job's
      // applicants are loaded once here, so the stats are accurate immediately,
      // and expanding a job just displays data that's already been fetched
      // (no extra network call, since applicantsMap is already filled).
      const results = await Promise.all(
        jobList.map((job) =>
          api
            .get(`/applications/job/${job._id}`)
            .then((r) => ({
              jobId: job._id,
              applicants: Array.isArray(r.data) ? r.data : r.data.applications || [],
            }))
            .catch(() => ({ jobId: job._id, applicants: [] }))
        )
      );
      const map = {};
      results.forEach(({ jobId, applicants }) => {
        map[jobId] = applicants;
      });
      setApplicantsMap(map);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load your posted jobs.",
      );
    } finally {
      setLoading(false);
    }
  };

  const toggleExpandJob = (jobId) => {
    // FIX (Issue 1, continued): applicants are already loaded for every job
    // up front now, so expanding just toggles visibility — no fetch needed
    // here anymore, and no more "loading applicants" spinner on expand.
    setExpandedJobId((prev) => (prev === jobId ? null : jobId));
  };

  const handleStatusChange = async (applicationId, jobId, newStatus) => {
    setUpdatingStatusId(applicationId);
    try {
      await api.put(`/applications/${applicationId}`, { status: newStatus });
      setApplicantsMap((prev) => ({
        ...prev,
        [jobId]: prev[jobId].map((app) =>
          app._id === applicationId ? { ...app, status: newStatus } : app,
        ),
      }));
    } catch (err) {
      alert(
        err.response?.data?.message || "Failed to update application status.",
      );
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const handleDeleteJob = async (jobId, e) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this job posting?"))
      return;
    try {
      await api.delete(`/job/${jobId}`);
      setJobs((prev) => prev.filter((j) => j._id !== jobId));
      if (expandedJobId === jobId) setExpandedJobId(null);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete job posting.");
    }
  };

  const totalJobs = jobs.length;
  const totalApplicants = Object.values(applicantsMap).reduce(
    (acc, apps) => acc + (apps?.length || 0),
    0,
  );
  // FIX (Issue 2): removed "pending" from this check — it isn't one of your
  // real status values (see the <select> options below: submitted,
  // under_review, shortlisted, rejected, hired). Checking for a status that
  // never exists meant half this condition was dead code. If your backend's
  // Application model DOES actually have a "pending" status, add it as an
  // <option> in the <select> too so the two stay in sync.
  const actionsNeeded = Object.values(applicantsMap)
    .flat()
    .filter((a) => a.status === "submitted").length;

  const getStatusConfig = (status) => {
    const s = status?.toLowerCase() || "submitted";
    switch (s) {
      case "shortlisted":
        return {
          color: "text-indigo-400",
          bg: "bg-indigo-400/10",
          border: "border-indigo-500/30",
          icon: Star,
        };
      case "rejected":
        return {
          color: "text-rose-400",
          bg: "bg-rose-400/10",
          border: "border-rose-500/30",
          icon: XCircle,
        };
      // FIX (Issue 3): "hired" used to fall into the generic gray "default"
      // case, same as a brand-new submission. That made it hard to spot your
      // best outcome at a glance. Now it gets its own clear green badge.
      case "hired":
        return {
          color: "text-emerald-400",
          bg: "bg-emerald-400/10",
          border: "border-emerald-500/30",
          icon: CheckCircle,
        };
      default:
        return {
          color: "text-slate-400",
          bg: "bg-slate-400/10",
          border: "border-slate-500/30",
          icon: Clock,
        };
    }
  };

  const getMatchScoreConfig = (score) => {
    // NOTE (Issue 4, not fixed here): this assumes each applicant object
    // returned by GET /api/applications/job/:jobId already includes a
    // `matchScore` field. Confirm that's actually true in your
    // applicationController.js — if it's missing, this quietly shows no
    // match badge instead of crashing, so it's safe, but double-check the
    // real field name/shape before relying on it.
    if (score === undefined || score === null) return null;
    const pct = Math.round(score * 100);
    if (pct >= 80)
      return {
        pct,
        color: "text-emerald-400",
        bg: "bg-emerald-400/10",
        border: "border-emerald-500/30",
      };
    if (pct >= 50)
      return {
        pct,
        color: "text-amber-400",
        bg: "bg-amber-400/10",
        border: "border-amber-500/30",
      };
    return {
      pct,
      color: "text-rose-400",
      bg: "bg-rose-400/10",
      border: "border-rose-500/30",
    };
  };

  // ── Loading State ──────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="w-full min-h-[60vh] flex flex-col items-center justify-center text-indigo-400 gap-4 px-4">
        <Loader2 className="w-8 h-8 animate-spin" />
        <p className="text-sm text-slate-400 animate-pulse text-center">
          Loading your recruiter dashboard...
        </p>
      </div>
    );
  }

  return (
    <div className="relative w-full max-w-6xl mx-auto px-4 py-6 sm:px-6 sm:py-8 lg:px-8 pb-safe">
      {/* Background Ambient Glows */}
      <div className="absolute top-0 left-0 w-64 h-64 sm:w-96 sm:h-96 bg-indigo-500/10 rounded-full blur-[80px] sm:blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-64 h-64 sm:w-96 sm:h-96 bg-purple-500/10 rounded-full blur-[80px] sm:blur-[100px] pointer-events-none" />

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="mb-6 sm:mb-8 relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white leading-tight">
            {`Welcome ${user.name} !`}
          </h1>
          <p className="text-slate-400 mt-1.5 text-sm sm:text-base">
            Manage job postings, review AI-ranked applicants, and track
            candidate progress.
          </p>
        </div>
        <button
          onClick={() => navigate("/jobs/create")}
          className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-semibold py-2.5 px-5 rounded-xl shadow-lg shadow-indigo-600/25 border border-indigo-500/30 text-sm transition-all touch-manipulation shrink-0"
        >
          <Plus className="w-4 h-4" />
          Post a New Job
        </button>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="mb-5 bg-rose-500/10 border border-rose-500/30 text-rose-300 px-4 py-3 rounded-xl flex items-start gap-3 text-sm relative z-10">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="flex-1 flex items-center justify-between gap-3">
            <span>{error}</span>
            <button
              onClick={fetchRecruiterJobs}
              className="shrink-0 flex items-center gap-1.5 text-xs font-medium text-rose-400 hover:text-rose-300 transition-colors touch-manipulation"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Retry
            </button>
          </div>
        </div>
      )}

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="relative z-10 flex flex-col gap-5 sm:gap-6"
      >
        {/* ── Stats Row ──────────────────────────────────────────────────── */}
        <motion.div
          variants={cardVariants}
          className="grid grid-cols-3 gap-3 sm:gap-5"
        >
          {[
            {
              label: "Active Postings",
              value: totalJobs,
              icon: Briefcase,
              color: "text-indigo-400",
              bg: "bg-indigo-500/20",
              border: "border-indigo-500/20",
            },
            {
              label: "Total Applicants",
              value: totalApplicants,
              icon: Users,
              color: "text-purple-400",
              bg: "bg-purple-500/20",
              border: "border-purple-500/20",
            },
            {
              label: "Actions Needed",
              value: actionsNeeded,
              icon: MailOpen,
              color: "text-amber-400",
              bg: "bg-amber-500/20",
              border: "border-amber-500/20",
            },
          ].map(({ label, value, icon: Icon, color, bg, border }) => (
            <div
              key={label}
              className="backdrop-blur-xl bg-slate-900/60 border border-slate-700/50 rounded-2xl p-4 sm:p-5 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]"
            >
              <div
                className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl ${bg} border ${border} flex items-center justify-center mb-3`}
              >
                <Icon className={`w-4 h-4 sm:w-5 sm:h-5 ${color}`} />
              </div>
              <p className="text-2xl sm:text-3xl font-bold text-white">
                {value}
              </p>
              <p className="text-[10px] sm:text-xs font-medium text-slate-500 uppercase tracking-wider mt-1">
                {label}
              </p>
            </div>
          ))}
        </motion.div>

        {/* ── Job Postings Card ───────────────────────────────────────────── */}
        <motion.div
          variants={cardVariants}
          className="backdrop-blur-xl bg-slate-900/60 border border-slate-700/50 rounded-2xl p-4 sm:p-6 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]"
        >
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base sm:text-lg font-semibold text-white flex items-center gap-2">
              <Briefcase className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-400 shrink-0" />
              Your Job Postings
            </h2>
            <span className="text-xs font-medium text-slate-400 bg-slate-800/50 px-2.5 py-1 rounded-lg border border-slate-700 shrink-0">
              {totalJobs} {totalJobs === 1 ? "Position" : "Positions"}
            </span>
          </div>

          {jobs.length === 0 ? (
            <div className="text-center py-16 border-2 border-dashed border-slate-700 rounded-xl bg-slate-950/20">
              <Briefcase className="w-10 h-10 text-slate-500 mx-auto mb-3 opacity-40" />
              <p className="text-sm font-medium text-slate-400">
                No jobs posted yet
              </p>
              <p className="text-xs text-slate-600 mt-1 max-w-xs mx-auto leading-relaxed">
                Post your first job to start receiving AI-ranked candidate
                applications.
              </p>
              <button
                onClick={() => navigate("/jobs/create")}
                className="mt-5 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-medium py-2.5 px-6 rounded-xl shadow-lg shadow-indigo-600/25 border border-indigo-500/30 text-sm transition-all touch-manipulation"
              >
                Post Your First Job
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {jobs.map((job) => {
                const isExpanded = expandedJobId === job._id;
                const jobApplicants = applicantsMap[job._id] || [];

                return (
                  <div
                    key={job._id}
                    className="group bg-slate-950/40 border border-slate-800 rounded-xl overflow-hidden hover:border-indigo-500/30 active:border-indigo-500/40 transition-all"
                  >
                    {/* Job Summary Row */}
                    <div
                      onClick={() => toggleExpandJob(job._id)}
                      className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer hover:bg-slate-800/30 active:bg-slate-800/50 transition-colors"
                    >
                      <div className="space-y-1 flex-1 min-w-0">
                        <h3 className="text-sm sm:text-base font-semibold text-slate-100 group-hover:text-indigo-300 transition-colors leading-snug truncate">
                          {job.title}
                        </h3>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <span className="w-1.5 h-1.5 bg-indigo-500/60 rounded-full" />
                            {job.location || "Remote"}
                          </span>
                          <span>
                            Posted{" "}
                            {new Date(job.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="hidden sm:flex flex-col items-end">
                          <span className="text-sm font-bold text-indigo-400">
                            {jobApplicants.length}
                          </span>
                          <span className="text-[10px] text-slate-500 uppercase tracking-wider">
                            Applicants
                          </span>
                        </div>

                        <button
                          onClick={(e) => handleDeleteJob(job._id, e)}
                          className="p-2 text-slate-600 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors touch-manipulation"
                          title="Delete Job"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>

                        <span className="text-xs font-medium text-indigo-400 flex items-center gap-1 transition-colors">
                          {isExpanded ? "Hide" : "Applicants"}
                          <ChevronDown
                            className={`w-4 h-4 transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`}
                          />
                        </span>
                      </div>
                    </div>

                    {/* Expandable Applicants Section */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.25, ease: "easeOut" }}
                          className="border-t border-slate-800/70 bg-slate-950/30 p-4 sm:p-5"
                        >
                          {jobApplicants.length === 0 ? (
                            <div className="text-center py-8 text-slate-500 bg-slate-950/20 rounded-xl border border-slate-800/50">
                              <Users className="w-7 h-7 mx-auto mb-2 opacity-30" />
                              <p className="text-sm">
                                No applicants yet for this position.
                              </p>
                              <p className="text-xs mt-1 text-slate-600">
                                Applications will appear here once candidates
                                apply.
                              </p>
                            </div>
                          ) : (
                            <div className="space-y-2.5">
                              <p className="text-[10px] font-semibold uppercase text-slate-500 tracking-widest mb-3">
                                Candidates ({jobApplicants.length})
                              </p>
                              {jobApplicants.map((app) => {
                                const statusCfg = getStatusConfig(app.status);
                                const StatusIcon = statusCfg.icon;
                                const matchCfg = getMatchScoreConfig(
                                  app.matchScore,
                                );
                                const initials = (app.candidate?.name || "C")
                                  .charAt(0)
                                  .toUpperCase();

                                return (
                                  <div
                                    key={app._id}
                                    className="p-3 sm:p-4 bg-slate-900/60 border border-slate-800 rounded-xl hover:border-slate-700 transition-colors"
                                  >
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                      {/* Candidate Info */}
                                      <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 flex items-center justify-center font-bold text-sm shrink-0">
                                          {initials}
                                        </div>
                                        <div className="min-w-0">
                                          <p className="text-sm font-semibold text-slate-200 truncate">
                                            {app.candidate?.name ||
                                              app.candidateName ||
                                              "Candidate"}
                                          </p>
                                          <p className="text-xs text-slate-500 truncate">
                                            {app.candidate?.email ||
                                              "No contact email"}
                                          </p>
                                        </div>
                                      </div>

                                      {/* Badges & Status */}
                                      <div className="flex items-center gap-2.5 flex-wrap">
                                        {/* AI Match Score */}
                                        {matchCfg && (
                                          <span
                                            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${matchCfg.bg} ${matchCfg.color} ${matchCfg.border}`}
                                          >
                                            <Star className="w-3 h-3" />
                                            {matchCfg.pct}% Match
                                          </span>
                                        )}

                                        {/* Current Status Badge */}
                                        <span
                                          className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${statusCfg.bg} ${statusCfg.color} ${statusCfg.border}`}
                                        >
                                          <StatusIcon className="w-3 h-3" />
                                          {(app.status || "submitted").replace(
                                            "_",
                                            " ",
                                          )}
                                        </span>

                                        {/* Status Selector */}
                                        <select
                                          disabled={
                                            updatingStatusId === app._id
                                          }
                                          value={app.status || "submitted"}
                                          onChange={(e) =>
                                            handleStatusChange(
                                              app._id,
                                              job._id,
                                              e.target.value,
                                            )
                                          }
                                          className="text-xs border border-slate-700 rounded-lg px-2.5 py-1.5 bg-slate-800 text-slate-300 font-medium focus:ring-1 focus:ring-indigo-500 focus:outline-none disabled:opacity-50 transition-colors hover:border-slate-600 touch-manipulation"
                                        >
                                          <option value="submitted">
                                            Submitted
                                          </option>
                                          <option value="under_review">
                                            Under Review
                                          </option>
                                          <option value="shortlisted">
                                            Shortlisted
                                          </option>
                                          <option value="rejected">
                                            Rejected
                                          </option>
                                          <option value="hired">Hired</option>
                                        </select>

                                        {updatingStatusId === app._id && (
                                          <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400 shrink-0" />
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}