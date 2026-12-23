import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { ArrowRight, Lock, ShieldCheck, Building2, UserCheck } from 'lucide-react';
import { useBgiAuth } from '../../context/BgiAuthContext';
import { bgiApi } from '../../lib/bgiApi';
import { BGI_FALLBACK_CATALOG } from '../../lib/bgiFallbackCatalog';
import { Button } from '../../components/ui/Button';

export const BgiAuthPage: React.FC<{ mode: 'login' | 'register' }> = ({ mode }) => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { login, register, user } = useBgiAuth();
  const [categories, setCategories] = useState<any[]>(BGI_FALLBACK_CATALOG.categories);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [regForm, setRegForm] = useState({
    owner_name: '',
    business_name: '',
    email: '',
    mobile: '',
    password: '',
    category_id: params.get('category') || 'cat-retail',
    location: '',
  });

  useEffect(() => {
    bgiApi.getCatalog().then((d) => setCategories(d.categories || [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (user && mode === 'login') {
      if (user.role === 'admin') navigate('/bgi-admin');
      else if (user.role === 'consultant') navigate('/consultant');
      else navigate('/dashboard');
    }
  }, [user, mode, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const loggedUser = await login(loginForm.email, loginForm.password);
      if (loggedUser.role === 'admin') navigate('/bgi-admin');
      else if (loggedUser.role === 'consultant') navigate('/consultant');
      else navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Login failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await register(regForm);
      navigate('/business-consulting/assessment');
    } catch (err: any) {
      setError(err.message || 'Registration failed.');
    } finally {
      setBusy(false);
    }
  };

  const quickFill = (email: string, password: string) => {
    setLoginForm({ email, password });
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] pt-28 pb-20 px-4">
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left brand / info column */}
        <div className="lg:col-span-5 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-xs font-semibold text-[#EA580C]">
            <ShieldCheck className="w-3.5 h-3.5" /> Local Development Auth (SQLite)
          </div>
          <h1 className="font-display text-3xl font-bold text-slate-950">
            {mode === 'login' ? 'Sign in to Aadvik Growth Portal' : 'Register Your Business'}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Access your Business Health Assessment, downloadable reports, 30/60/90-day improvement roadmap, consultation bookings, and SaaS recommendations.
          </p>

          {mode === 'login' && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-[#FF6B00]" /> Local Demo Accounts (Click to Fill)
              </p>
              <div className="space-y-2 text-xs">
                {[
                  ['Customer (Demo Retail)', 'demo@retailbusiness.in', 'Demo@123'],
                  ['Lead Consultant', 'consultant@aadvik.solutions', 'Consultant@123'],
                  ['Administrator', 'admin@aadvik.solutions', 'Admin@123'],
                ].map(([label, em, pw]) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => quickFill(em, pw)}
                    className="w-full text-left px-3 py-2 rounded-lg border border-slate-200 hover:border-[#FF6B00] hover:bg-orange-50/40 transition-colors flex items-center justify-between"
                  >
                    <div>
                      <span className="font-bold text-slate-900 block">{label}</span>
                      <span className="text-slate-500">{em}</span>
                    </div>
                    <span className="text-[11px] font-semibold text-[#EA580C]">Use</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="text-xs text-slate-500 flex items-start gap-2">
            <Lock className="w-4 h-4 shrink-0 text-slate-400 mt-0.5" />
            <span>Passwords are hashed locally using scrypt with random salts. Production Supabase auth is not connected in local dev mode.</span>
          </div>
        </div>

        {/* Right form card */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
          <div className="flex gap-2 p-1 bg-slate-100 rounded-xl mb-6">
            <Link
              to="/business-consulting/register"
              className={`flex-1 text-center py-2 text-sm font-semibold rounded-lg transition-colors ${
                mode === 'register' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Create Account
            </Link>
            <Link
              to="/business-consulting/login"
              className={`flex-1 text-center py-2 text-sm font-semibold rounded-lg transition-colors ${
                mode === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sign In
            </Link>
          </div>

          {error && (
            <div className="mb-5 p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address</label>
                <input
                  required
                  type="email"
                  value={loginForm.email}
                  onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-[#FF6B00] focus:outline-none"
                  placeholder="you@company.com"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
                <input
                  required
                  type="password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-[#FF6B00] focus:outline-none"
                  placeholder="••••••••"
                />
              </div>
              <Button type="submit" variant="primary" size="lg" loading={busy} className="w-full">
                Sign In <ArrowRight className="w-4 h-4" />
              </Button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Owner Name *</label>
                  <input
                    required
                    value={regForm.owner_name}
                    onChange={(e) => setRegForm({ ...regForm, owner_name: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-[#FF6B00] focus:outline-none"
                    placeholder="e.g. Suresh Patel"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Business Name *</label>
                  <input
                    required
                    value={regForm.business_name}
                    onChange={(e) => setRegForm({ ...regForm, business_name: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-[#FF6B00] focus:outline-none"
                    placeholder="e.g. Patel Traders"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address *</label>
                  <input
                    required
                    type="email"
                    value={regForm.email}
                    onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-[#FF6B00] focus:outline-none"
                    placeholder="owner@business.com"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Mobile Number *</label>
                  <input
                    required
                    value={regForm.mobile}
                    onChange={(e) => setRegForm({ ...regForm, mobile: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-[#FF6B00] focus:outline-none"
                    placeholder="+91 98XXXXXXXX"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Industry Category *</label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                    <select
                      value={regForm.category_id}
                      onChange={(e) => setRegForm({ ...regForm, category_id: e.target.value })}
                      className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:border-[#FF6B00] focus:outline-none"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Business Location</label>
                  <input
                    value={regForm.location}
                    onChange={(e) => setRegForm({ ...regForm, location: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-[#FF6B00] focus:outline-none"
                    placeholder="City, State"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Create Password (min 6 chars) *</label>
                <input
                  required
                  minLength={6}
                  type="password"
                  value={regForm.password}
                  onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-[#FF6B00] focus:outline-none"
                  placeholder="••••••••"
                />
              </div>

              <Button type="submit" variant="primary" size="lg" loading={busy} className="w-full">
                Register &amp; Start Free Health Check <ArrowRight className="w-4 h-4" />
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
