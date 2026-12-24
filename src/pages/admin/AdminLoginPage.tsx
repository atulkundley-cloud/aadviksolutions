import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Mail, ArrowRight, ShieldCheck, Database, Key } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';
import { Button } from '../../components/ui/Button';

export const AdminLoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login, isAdmin, isConfigured } = useAuth();
  const { settings } = useSite();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'Admin Portal Login — Aadvik Solutions';
    if (isAdmin) {
      navigate('/admin', { replace: true });
    }
  }, [isAdmin, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await login(email, password);
      if (result.success) {
        navigate('/admin');
      } else {
        setError(result.error || 'Authentication rejected. Verify credentials.');
      }
    } catch (err: any) {
      setError(err.message || 'Login attempt failed');
    } finally {
      setLoading(false);
    }
  };

  const handleFillDemo = () => {
    setEmail('admin@aadvik.solutions');
    setPassword('Aadvik@2026');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4 relative bg-grid-pattern">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-orange-200/40 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-md w-full relative z-10">
        {/* Brand Header */}
        <div className="text-center mb-8 space-y-3">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <img src={settings.logo_url || '/logo.png'} alt="Logo" className="h-12 w-auto mx-auto" />
          </Link>
          <h1 className="text-2xl font-black text-slate-900 font-display">
            Aadvik <span className="text-[#FF6B00]">Super Admin</span>
          </h1>
          <p className="text-xs text-slate-600">
            One login for website CMS, WhatsApp automation, AI, consulting &amp; builder
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-[0_20px_50px_-20px_rgba(15,23,42,0.14)] space-y-6">
          {/* Status Badge */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
            <div className="flex items-center gap-2 text-slate-700 font-medium">
              <Database className="w-4 h-4 text-[#FF6B00]" />
              <span>{isConfigured ? 'Supabase Auth Online' : 'Local Sandbox Mode Active'}</span>
            </div>
            <span
              className={`w-2 h-2 rounded-full ${
                isConfigured ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'
              }`}
            />
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Administrator Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@aadvik.solutions"
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:border-[#FF6B00] focus:ring-2 focus:ring-orange-100"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:border-[#FF6B00] focus:ring-2 focus:ring-orange-100"
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={loading}
              className="w-full mt-2"
              id="admin-login-submit"
            >
              <span>Sign In to Admin Dashboard</span>
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>
          </form>

          {/* Quick Demo Credentials Helper */}
          {!isConfigured && (
            <div className="pt-3 border-t border-slate-200 text-center">
              <button
                type="button"
                onClick={handleFillDemo}
                className="text-xs text-[#EA580C] hover:underline font-semibold flex items-center justify-center gap-1.5 mx-auto"
              >
                <Key className="w-3.5 h-3.5" />
                <span>Fill Development Credentials</span>
              </button>
              <p className="text-[10px] text-slate-500 mt-1">
                (admin@aadvik.solutions / Aadvik@2026)
              </p>
            </div>
          )}
        </div>

        {/* Back to website */}
        <div className="mt-6 text-center">
          <Link to="/" className="text-xs text-slate-600 hover:text-slate-900 font-medium transition-colors">
            ← Return to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
};
