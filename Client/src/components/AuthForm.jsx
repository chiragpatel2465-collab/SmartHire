import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Mail, 
  Lock, 
  User, 
  Briefcase, 
  UserCheck, 
  Loader2, 
  AlertCircle, 
  ArrowRight,
  Eye,
  EyeOff
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const AuthForm = ({ mode = 'login' }) => {
  const navigate = useNavigate();
  const { login, register } = useAuth();

  const isLogin = mode === 'login';

  // Controlled Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'candidate', // Exact match for backend enum: "candidate" | "recruiter"
  });

  // UI State
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Field change handler
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError(null); // Clear errors when user edits
  };

  // Direct role tab selector
  const handleRoleSelect = (role) => {
    setFormData((prev) => ({ ...prev, role }));
    if (error) setError(null);
  };

  // Form Submission Logic
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      if (isLogin) {
        // --- LOGIN FLOW ---
        const res = await login({
          email: formData.email,
          password: formData.password,
        });

        if (res?.success) {
          // Redirect based on user role returned from API/context
          const userRole = res?.user?.role || res?.role;
          if (userRole === 'recruiter') {
            navigate('/recruiter/dashboard');
          } else if (userRole === 'candidate') {
            navigate('/candidate/dashboard');
          } else {
            navigate('/dashboard');
          }
        } else {
          setError(res?.error?.response?.data?.message || res?.error?.message || 'Invalid credentials. Please check and try again.');
        }
      } else {
        // --- REGISTER FLOW ---
        const res = await register({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: formData.role, // Backend enum match ("candidate" | "recruiter")
        });

        if (res?.success) {
          // If auto-logged in post-registration
          if (res?.user) {
            const userRole = res.user.role || formData.role;
            navigate(userRole === 'recruiter' ? '/recruiter/dashboard' : '/candidate/dashboard');
          } else {
            // Otherwise redirect to login page
            navigate('/login', { state: { registered: true } });
          }
        } else {
          setError(res?.error?.response?.data?.message || res?.error?.message || 'Registration failed. Please check your details.');
        }
      }
    } catch (err) {
      setError(err?.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative w-full max-w-md mx-auto">
      {/* Background Ambient Glow Behind Glass */}
      <div className="absolute -top-10 -left-10 w-48 h-48 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />

      {/* Main Glassmorphic Container */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="relative backdrop-blur-xl bg-slate-900/60 border border-slate-700/50 rounded-2xl p-8 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] text-slate-100"
      >
        {/* Header */}
        <div className="mb-6 text-center">
          <h2 className="text-2xl font-bold tracking-tight text-white">
            {isLogin ? 'Welcome Back' : 'Create an Account'}
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            {isLogin
              ? 'Enter your credentials to access your account'
              : 'Sign up to get started with our platform'}
          </p>
        </div>

        {/* Error Banner */}
        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginBottom: 0 }}
              animate={{ opacity: 1, height: 'auto', marginBottom: 20 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              className="bg-rose-500/10 border border-rose-500/30 text-rose-300 px-4 py-3 rounded-lg flex items-center gap-3 text-sm overflow-hidden"
            >
              <AlertCircle className="w-5 h-5 shrink-0 text-rose-400" />
              <span>{error}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* REGISTER-ONLY FIELDS */}
          {!isLogin && (
            <>
              {/* Name Field */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5 uppercase tracking-wider">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    name="name"
                    required={!isLogin}
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Jane Doe"
                    disabled={submitting}
                    className="w-full bg-slate-950/40 border border-slate-800 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/80 focus:ring-2 focus:ring-indigo-500/20 transition-all disabled:opacity-50"
                  />
                </div>
              </div>

              {/* Role Selection (Matches enum: candidate/recruiter) */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5 uppercase tracking-wider">
                  I am a
                </label>
                <div className="grid grid-cols-2 gap-2 p-1 bg-slate-950/50 border border-slate-800/80 rounded-lg">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleRoleSelect('candidate')}
                    className={`flex items-center justify-center gap-2 py-2 px-3 rounded-md text-xs font-medium transition-all ${
                      formData.role === 'candidate'
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                    }`}
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    Candidate
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleRoleSelect('recruiter')}
                    className={`flex items-center justify-center gap-2 py-2 px-3 rounded-md text-xs font-medium transition-all ${
                      formData.role === 'recruiter'
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                    }`}
                  >
                    <Briefcase className="w-3.5 h-3.5" />
                    Recruiter
                  </button>
                </div>
              </div>
            </>
          )}

          {/* Email Field */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5 uppercase tracking-wider">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                disabled={submitting}
                className="w-full bg-slate-950/40 border border-slate-800 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/80 focus:ring-2 focus:ring-indigo-500/20 transition-all disabled:opacity-50"
              />
            </div>
          </div>

          {/* Password Field */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5 uppercase tracking-wider">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                disabled={submitting}
                className="w-full bg-slate-950/40 border border-slate-800 rounded-lg pl-10 pr-10 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/80 focus:ring-2 focus:ring-indigo-500/20 transition-all disabled:opacity-50"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                disabled={submitting}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors disabled:opacity-50 focus:outline-none"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full mt-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2.5 px-4 rounded-lg shadow-lg shadow-indigo-600/25 border border-indigo-500/30 flex items-center justify-center gap-2 text-sm transition-all active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{isLogin ? 'Authenticating...' : 'Creating Account...'}</span>
              </>
            ) : (
              <>
                <span>{isLogin ? 'Sign In' : 'Register Now'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Footer Toggle Link */}
        <div className="mt-6 text-center text-xs text-slate-400">
          {isLogin ? (
            <p>
              Don't have an account?{' '}
              <button
                type="button"
                onClick={() => navigate('/register')}
                className="text-indigo-400 hover:text-indigo-300 font-medium underline underline-offset-4 transition-colors"
              >
                Sign up
              </button>
            </p>
          ) : (
            <p>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="text-indigo-400 hover:text-indigo-300 font-medium underline underline-offset-4 transition-colors"
              >
                Log in
              </button>
            </p>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default AuthForm;