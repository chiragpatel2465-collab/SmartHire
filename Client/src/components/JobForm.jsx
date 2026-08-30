import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from "../api/axios.js";
import { 
  Briefcase, 
  Building, 
  MapPin, 
  FileText, 
  List, 
  DollarSign, 
  Loader2, 
  AlertCircle, 
  Save,
  ArrowLeft
} from 'lucide-react';

export const JobForm = ({ mode = 'create' }) => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = mode === 'edit';

  const [formData, setFormData] = useState({
    title: '',
    company: '',
    location: 'Remote',
    description: '',
    requirements: '', 
    salaryMin: '',
    salaryMax: '',
    isActive: true,
  });

  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Fetch existing job data if in Edit mode using Axios
  useEffect(() => {
    if (!isEdit || !id) return;

    const fetchJob = async () => {
      try {
        const res = await api.get(`/job/${id}`);
        // Adjust this depending on whether your backend returns { data: job } or just the job object
        const jobData = res.data?.data || res.data; 
        
        setFormData({
          title: jobData.title || '',
          company: jobData.company || '',
          location: jobData.location || 'Remote',
          description: jobData.description || '',
          requirements: jobData.requirements ? jobData.requirements.join(', ') : '',
          salaryMin: jobData.salaryRange?.min || '',
          salaryMax: jobData.salaryRange?.max || '',
          isActive: jobData.isActive !== undefined ? jobData.isActive : true,
        });
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'Could not load job data.');
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [isEdit, id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (error) setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!formData.title.trim() || !formData.company.trim() || !formData.description.trim()) {
      setError('Title, Company, and Description are required.');
      return;
    }

    const requirementsArray = formData.requirements
      .split(',')
      .map(item => item.trim())
      .filter(item => item.length > 0);

    const payload = {
      title: formData.title,
      company: formData.company,
      description: formData.description,
      location: formData.location || 'Remote',
      requirements: requirementsArray,
      salaryRange: {
        min: formData.salaryMin ? Number(formData.salaryMin) : undefined,
        max: formData.salaryMax ? Number(formData.salaryMax) : undefined,
      },
      isActive: formData.isActive,
    };

    setSubmitting(true);

    try {
      const url = isEdit ? `/job/${id}` : '/job';
      
      // Axios handles the method, headers (if configured in your instance), and stringifying payload
      await api({
        method: isEdit ? 'PUT' : 'POST',
        url: url,
        data: payload
      });

      navigate('/recruiter/dashboard');
    } catch (err) {
      // Axios stores backend error payloads in err.response.data
      setError(
        err.response?.data?.message || 
        err.response?.data?.error || 
        err.message || 
        'An unexpected error occurred while saving.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full h-96 flex flex-col items-center justify-center text-indigo-400 gap-4">
        <Loader2 className="w-8 h-8 animate-spin" />
        <p className="text-sm text-slate-400 animate-pulse">Loading job details...</p>
      </div>
    );
  }

  return (
    <div className="relative w-full max-w-3xl mx-auto p-4 md:p-8">
      {/* Background Ambient Glows */}
      <div className="absolute top-0 left-0 w-72 h-72 bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-72 h-72 bg-purple-500/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Back Navigation & Header */}
      <div className="mb-6 relative z-10">
        <button 
          onClick={() => navigate('/recruiter/dashboard')}
          className="flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-indigo-400 transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </button>
        <h1 className="text-3xl font-bold tracking-tight text-white">
          {isEdit ? 'Edit Job Posting' : 'Create New Job'}
        </h1>
        <p className="text-slate-400 mt-2">
          {isEdit ? 'Update the details for this open position.' : 'Fill out the details below to post a new opening.'}
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="relative z-10 backdrop-blur-xl bg-slate-900/60 border border-slate-700/50 rounded-2xl p-6 md:p-8 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]"
      >
        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginBottom: 0 }}
              animate={{ opacity: 1, height: 'auto', marginBottom: 24 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              className="bg-rose-500/10 border border-rose-500/30 text-rose-300 px-4 py-3 rounded-lg flex items-center gap-3 text-sm overflow-hidden"
            >
              <AlertCircle className="w-5 h-5 shrink-0 text-rose-400" />
              <span>{error}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSubmit} className="space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5 uppercase tracking-wider">
                Job Title *
              </label>
              <div className="relative">
                <Briefcase className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  disabled={submitting}
                  placeholder="e.g. Senior Frontend Developer"
                  className="w-full bg-slate-950/40 border border-slate-800 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/80 focus:ring-2 focus:ring-indigo-500/20 transition-all disabled:opacity-50"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5 uppercase tracking-wider">
                Company *
              </label>
              <div className="relative">
                <Building className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  name="company"
                  value={formData.company}
                  onChange={handleChange}
                  disabled={submitting}
                  placeholder="e.g. Acme Corp"
                  className="w-full bg-slate-950/40 border border-slate-800 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/80 focus:ring-2 focus:ring-indigo-500/20 transition-all disabled:opacity-50"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5 uppercase tracking-wider">
                Location
              </label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  disabled={submitting}
                  placeholder="e.g. Remote, New York, NY"
                  className="w-full bg-slate-950/40 border border-slate-800 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/80 focus:ring-2 focus:ring-indigo-500/20 transition-all disabled:opacity-50"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5 uppercase tracking-wider">
                Salary Range (Min - Max)
              </label>
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <DollarSign className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="number"
                    name="salaryMin"
                    value={formData.salaryMin}
                    onChange={handleChange}
                    disabled={submitting}
                    placeholder="Min"
                    className="w-full bg-slate-950/40 border border-slate-800 rounded-lg pl-10 pr-3 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/80 focus:ring-2 focus:ring-indigo-500/20 transition-all disabled:opacity-50"
                  />
                </div>
                <div className="relative flex-1">
                  <DollarSign className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="number"
                    name="salaryMax"
                    value={formData.salaryMax}
                    onChange={handleChange}
                    disabled={submitting}
                    placeholder="Max"
                    className="w-full bg-slate-950/40 border border-slate-800 rounded-lg pl-10 pr-3 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/80 focus:ring-2 focus:ring-indigo-500/20 transition-all disabled:opacity-50"
                  />
                </div>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5 uppercase tracking-wider flex justify-between">
              <span>Job Description *</span>
            </label>
            <div className="relative">
              <FileText className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                disabled={submitting}
                rows={5}
                placeholder="Describe the role, responsibilities, and benefits..."
                className="w-full bg-slate-950/40 border border-slate-800 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/80 focus:ring-2 focus:ring-indigo-500/20 transition-all disabled:opacity-50 resize-y custom-scrollbar"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5 uppercase tracking-wider flex justify-between">
              <span>Requirements / Skills</span>
              <span className="text-slate-500 normal-case tracking-normal">Comma separated</span>
            </label>
            <div className="relative">
              <List className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                name="requirements"
                value={formData.requirements}
                onChange={handleChange}
                disabled={submitting}
                placeholder="e.g. React, Node.js, 3+ years experience, MongoDB"
                className="w-full bg-slate-950/40 border border-slate-800 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/80 focus:ring-2 focus:ring-indigo-500/20 transition-all disabled:opacity-50"
              />
            </div>
          </div>

          {isEdit && (
            <div className="flex items-center gap-3 p-4 bg-slate-950/30 border border-slate-800/80 rounded-lg">
              <div className="relative flex items-center">
                <input
                  type="checkbox"
                  name="isActive"
                  id="isActive"
                  checked={formData.isActive}
                  onChange={handleChange}
                  disabled={submitting}
                  className="sr-only"
                />
                <div 
                  onClick={() => !submitting && setFormData(prev => ({ ...prev, isActive: !prev.isActive }))}
                  className={`w-11 h-6 rounded-full cursor-pointer transition-colors duration-200 ease-in-out ${formData.isActive ? 'bg-indigo-600' : 'bg-slate-700'}`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full mt-1 transition-transform duration-200 ease-in-out ${formData.isActive ? 'translate-x-6' : 'translate-x-1'}`} />
                </div>
              </div>
              <div>
                <label htmlFor="isActive" className="text-sm font-medium text-slate-200 cursor-pointer">
                  Job is {formData.isActive ? 'Active' : 'Closed'}
                </label>
                <p className="text-xs text-slate-500">
                  {formData.isActive ? 'Candidates can currently see and apply to this job.' : 'This job is hidden from candidates.'}
                </p>
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-slate-800">
            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto sm:px-8 bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2.5 rounded-lg shadow-lg shadow-indigo-600/25 border border-indigo-500/30 flex items-center justify-center gap-2 text-sm transition-all active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed ml-auto"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{isEdit ? 'Saving Changes...' : 'Posting Job...'}</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>{isEdit ? 'Update Job' : 'Publish Job'}</span>
                </>
              )}
            </button>
          </div>
          
        </form>
      </motion.div>
    </div>
  );
};

export default JobForm;