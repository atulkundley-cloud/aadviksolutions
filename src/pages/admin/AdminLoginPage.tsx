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
    <div className="admin-dark min-h-screen bg-[#060A14] flex items-center justify-center p-4 relative bg-grid-pattern">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#FF6B00]/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-md w-full relative z-10">
        {/* Brand Header */}
        <div className="text-center mb-8 space-y-3">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <img src={settings.logo_url || '/logo.png'} alt="Logo" className="h-12 w-auto mx-auto" />
          </Link>
          <h1 className="text-2xl font-black text-white font-display">
            Aadvik <span className="text-[#FF6B00]">Admin Portal</span>
          </h1>
          <p className="text-xs text-slate-400">
            Secure administrative control & content management engine
          </p>
        </div>

        {/* Card */}
        <div className="glass-card rounded-3xl p-8 border border-white/10 shadow-2xl space-y-6">
          {/* Status Badge */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/5 text-xs">
            <div className="flex items-center gap-2 text-slate-300">
              <Database className="w-4 h-4 text-[#FF6B00]" />
              <span>{isConfigured ? 'Supabase Auth Online' : 'Local Sandbox Mode Active'}</span>
            </div>
            <span
              className={`w-2 h-2 rounded-full ${
                isConfigured ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'
              }`}
            />
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/25 text-red-300 text-xs">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Administrator Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@aadvik.solutions"
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#FF6B00]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#FF6B00]"
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="glow"
              size="md"
              loading={loading}
              className="w-full mt-2"
              id="admin-login-submit"
            >
              <span>Authenticate & Enter Console</span>
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>
          </form>

          {/* Quick Demo Credentials Helper */}
          {!isConfigured && (
            <div className="pt-3 border-t border-white/10 text-center">
              <button
                type="button"
                onClick={handleFillDemo}
                className="text-xs text-[#FFA066] hover:underline font-semibold flex items-center justify-center gap-1.5 mx-auto"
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
          <Link to="/" className="text-xs text-slate-400 hover:text-white transition-colors">
            ← Return to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
};
