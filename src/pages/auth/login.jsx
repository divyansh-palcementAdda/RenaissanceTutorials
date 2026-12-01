import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Award,
} from 'lucide-react';
import heroImg from '../../assets/hero.png';
import ruLogo from '../../assets/png/RU Logo.png';
import { login } from '../../services/authServices';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@gmail.com');
  const [password, setPassword] = useState('admin123');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setIsLoading(true);

    try {
      await login(email, password);
      navigate('/students');
    } catch (err) {
      setError(err.message || 'Login failed. Please verify credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFillDemo = () => {
    setEmail('admin@gmail.com');
    setPassword('admin123');
    setError('');
  };

  return (
    <div className="flex min-h-screen w-full bg-gray-50 text-gray-900">
      {/* LEFT SIDE: Image Section */}
      <div className="hidden sm:flex sm:w-1/2 lg:w-3/5 flex-col justify-between bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-8 lg:p-12 border-r border-gray-200 relative overflow-hidden">
        {/* Subtle decorative glow accents */}
        <div className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 right-0 h-96 w-96 rounded-full bg-teal-500/10 blur-3xl" />

        {/* Top Branding */}
        <div className="relative z-10 flex items-center space-x-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white p-1 shadow-sm border border-gray-200">
            <img src={ruLogo} alt="Renaissance University" className="h-full w-auto object-contain" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-gray-900">Renaissance University</h1>
            <p className="text-xs text-emerald-700 font-semibold tracking-wider uppercase">
              Student & Certificate Admin Portal
            </p>
          </div>
        </div>
        {/* Bottom Feature Badges */}
        <div className="relative z-10 flex flex-wrap gap-4 text-xs text-gray-600 border-t border-gray-200 pt-6">
          <div className="flex items-center space-x-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span>Role-Based Access Control</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <Award className="h-4 w-4 text-emerald-600" />
            <span>Automated Vector PDF Issuance</span>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE: Form Section */}
      <div className="flex w-full sm:w-1/2 lg:w-2/5 flex-col justify-center px-6 py-12 sm:px-10 lg:px-14 bg-white">
        <div className="mx-auto w-full max-w-md">
          {/* Mobile brand header */}
          <div className="flex sm:hidden items-center space-x-3 mb-8">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white p-1 shadow-sm border border-gray-200">
              <img src={ruLogo} alt="Renaissance University" className="h-full w-auto object-contain" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Renaissance Univ.</h2>
              <span className="text-xs text-emerald-600 font-semibold uppercase">Admin Panel</span>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-900">
              Administrator Login
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Sign in to manage student registrations and track issued certificates.
            </p>
          </div>

          {/* Error notification */}
          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
              {error}
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700">
                Email Address
              </label>
              <div className="relative mt-1.5">
                <span className="pointer-events-none absolute left-3.5 top-3 text-gray-400">
                  <Mail className="h-4 w-4" />
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@gmail.com"
                  className="w-full rounded-xl border border-gray-300 bg-gray-50 py-2.5 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-400 transition-colors focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700">
                  Password
                </label>
                <a
                  href="#forgot"
                  onClick={(e) => {
                    e.preventDefault();
                    alert('Password reset instructions dispatched to registered email.');
                  }}
                  className="text-xs text-emerald-600 hover:text-emerald-700 transition-colors"
                >
                  Forgot password?
                </a>
              </div>
              <div className="relative mt-1.5">
                <span className="pointer-events-none absolute left-3.5 top-3 text-gray-400">
                  <Lock className="h-4 w-4" />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-gray-300 bg-gray-50 py-2.5 pl-10 pr-10 text-sm text-gray-900 placeholder-gray-400 transition-colors focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 rounded-md p-1 text-gray-400 hover:text-gray-700 transition-colors"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center space-x-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 bg-white text-emerald-600 focus:ring-emerald-500"
                />
                <span className="text-gray-600">Remember credentials</span>
              </label>

              <button
                type="button"
                onClick={handleFillDemo}
                className="font-medium text-emerald-600 hover:text-emerald-700 hover:underline"
              >
                Auto-fill Admin Demo
              </button>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="flex w-full items-center justify-center space-x-2 rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700 active:bg-emerald-800 transition-colors disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  <span>Signing In...</span>
                </>
              ) : (
                <>
                  <span>Access Admin Control Panel</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Credentials Info */}
          <div className="mt-8 rounded-xl border border-gray-200 bg-gray-50 p-4 text-xs text-gray-600">
            <p className="font-semibold text-gray-900 mb-1">Administrator Demo Access:</p>
            <div className="flex justify-between text-gray-500">
              <span>
                Email: <code className="text-gray-800 font-semibold">admin@gmail.com</code>
              </span>
              <span>
                Pass: <code className="text-gray-800 font-semibold">Admin@123</code>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
